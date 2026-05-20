import ChatHistory from '../models/ChatHistory.js';
import AiLog from '../models/AiLog.js';
import { executeReadOnlyQueries, getPolicyContext, buildDatabaseFallbackAnswer } from '../services/databaseQueryService.js';
import { generateContextualAnswer } from '../services/openaiService.js';
import { validateAiAnswer } from '../services/aiValidationService.js';
import { generateSqlQueriesForMessage } from '../services/sqlGenerationService.js';
import { redactSensitive } from '../utils/sanitize.js';

const safeSources = (dbContext, policies) => [
  ...dbContext.map((item) => item.source),
  ...policies.map((item) => `policy:${item.topic}`)
];

const getRecentHistory = async (sessionId) => {
  const rows = await ChatHistory.findAll({
    where: { sessionId },
    order: [['createdAt', 'DESC']],
    limit: 8
  });

  return rows.reverse().map((row) => ({
    role: row.role,
    content: row.message
  }));
};

const hasDatabaseRows = (dbContext) => {
  return dbContext.some((item) => Array.isArray(item.rows) && item.rows.length > 0);
};

const safeFallbackQueries = [
  {
    source: 'safe_faqs',
    sql: `
      SELECT topic, question, answer
      FROM faqs
      WHERE active = true
      ORDER BY "updatedAt" DESC
      LIMIT 5
    `,
    replacements: {}
  },
  {
    source: 'safe_catalog_summary',
    sql: `
      SELECT COUNT(*)::int AS product_count,
             COUNT(DISTINCT "brandId")::int AS brand_count,
             COUNT(DISTINCT "categoryId")::int AS category_count
      FROM products
      WHERE "deletedAt" IS NULL
    `,
    replacements: {}
  }
];

export const sendChatMessage = async (req, res, next) => {
  const startedAt = Date.now();
  const sessionId = req.chatSessionId;
  const userId = req.user?.id || null;
  const message = req.body.message;
  let finalAnswer = '';
  let sources = [];
  let totalUsage = {};

  try {
    await ChatHistory.create({ sessionId, userId, role: 'user', message });

    const history = await getRecentHistory(sessionId);
    let generatedSql;
    let dbContext;

    try {
      generatedSql = await generateSqlQueriesForMessage({ message, userId, history });
      dbContext = await executeReadOnlyQueries(generatedSql.queries);
    } catch (sqlError) {
      generatedSql = { queries: safeFallbackQueries, usage: sqlError.usage || {} };
      dbContext = await executeReadOnlyQueries(safeFallbackQueries);
    }

    if (!hasDatabaseRows(dbContext)) {
      const retryMessage = `${message}\nLa consulta SQL anterior no devolvio filas. Genera SQL mas amplio usando sinonimos reales del catalogo y valores existentes: categorias Zapatos, Ropa, Accesorios, Equipamiento.`;
      const retrySql = await generateSqlQueriesForMessage({ message: retryMessage, userId, history });
      const retryContext = await executeReadOnlyQueries(retrySql.queries);
      generatedSql = {
        queries: retrySql.queries,
        usage: {
          prompt_tokens: (generatedSql.usage.prompt_tokens || 0) + (retrySql.usage.prompt_tokens || 0),
          completion_tokens: (generatedSql.usage.completion_tokens || 0) + (retrySql.usage.completion_tokens || 0),
          total_tokens: (generatedSql.usage.total_tokens || 0) + (retrySql.usage.total_tokens || 0)
        }
      };
      dbContext = retryContext;
    }
    const policyContext = getPolicyContext(message);
    sources = safeSources(dbContext, policyContext);
    totalUsage = {
      promptTokens: generatedSql.usage.prompt_tokens || 0,
      completionTokens: generatedSql.usage.completion_tokens || 0,
      totalTokens: generatedSql.usage.total_tokens || 0
    };

    const fallbackAnswer = buildDatabaseFallbackAnswer(dbContext, policyContext);
    let responseStatus = 'db_fallback';

    try {
      const firstLayer = await generateContextualAnswer({
        message,
        dbContext,
        policyContext,
        history
      });

      const secondLayer = await validateAiAnswer({
        answer: firstLayer.answer,
        message,
        dbContext
      });

      totalUsage = {
        promptTokens: totalUsage.promptTokens + (firstLayer.usage.prompt_tokens || 0) + (secondLayer.usage.prompt_tokens || 0),
        completionTokens: totalUsage.completionTokens + (firstLayer.usage.completion_tokens || 0) + (secondLayer.usage.completion_tokens || 0),
        totalTokens: totalUsage.totalTokens + (firstLayer.usage.total_tokens || 0) + (secondLayer.usage.total_tokens || 0)
      };

      finalAnswer = secondLayer.approved ? secondLayer.safeAnswer : fallbackAnswer;
      responseStatus = secondLayer.approved ? 'success' : 'filtered_db_fallback';
    } catch (aiError) {
      finalAnswer = fallbackAnswer;
      responseStatus = 'openai_error_db_fallback';
    }

    await ChatHistory.create({
      sessionId,
      userId,
      role: 'assistant',
      message: finalAnswer,
      sources
    });

    await AiLog.create({
      sessionId,
      userId,
      question: redactSensitive(message),
      answer: redactSensitive(finalAnswer),
      sources,
      responseTimeMs: Date.now() - startedAt,
      ...totalUsage,
      status: responseStatus
    });

    return res.json({
      success: true,
      message: finalAnswer,
      sources,
      timestamp: new Date().toISOString(),
      sessionId
    });
  } catch (error) {
    const publicMessage = error.message?.includes('OPENAI_API_KEY')
      ? 'El asistente IA aun no tiene configurada la API key de OpenAI.'
      : 'No pude responder ahora. Intenta nuevamente en unos segundos.';

    await AiLog.create({
      sessionId,
      userId,
      question: redactSensitive(message),
      answer: redactSensitive(finalAnswer),
      sources,
      responseTimeMs: Date.now() - startedAt,
      status: 'error',
      errorMessage: redactSensitive(error.message)
    }).catch(() => null);

    return res.status(503).json({
      success: false,
      message: publicMessage,
      sources: [],
      timestamp: new Date().toISOString(),
      sessionId
    });
  }
};

export const getChatHistory = async (req, res, next) => {
  try {
    const sessionId = req.chatSessionId;
    const rows = await ChatHistory.findAll({
      where: { sessionId },
      order: [['createdAt', 'ASC']],
      limit: 50
    });

    return res.json({
      success: true,
      history: rows.map((row) => ({
        id: row.id,
        role: row.role,
        message: row.message,
        sources: row.sources,
        timestamp: row.createdAt
      })),
      timestamp: new Date().toISOString(),
      sessionId
    });
  } catch (error) {
    return next(error);
  }
};

export const deleteChatHistory = async (req, res, next) => {
  try {
    const sessionId = req.chatSessionId;
    await ChatHistory.destroy({ where: { sessionId } });

    return res.json({
      success: true,
      message: 'Historial de chat eliminado.',
      sources: [],
      timestamp: new Date().toISOString(),
      sessionId
    });
  } catch (error) {
    return next(error);
  }
};
