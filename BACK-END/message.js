const { getAnswer } = require('./database');

async function processMessage(message) {
    try {
        const answer = await getAnswer(message);
        return answer;
    } catch (error) {
        console.error('خطأ في معالجة الرسالة:', error);
        return "عذراً، حدث خطأ في معالجة رسالتك. الرجاء المحاولة مرة أخرى.";
    }
}

module.exports = { processMessage };