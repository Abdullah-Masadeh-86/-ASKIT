const mongoose = require('mongoose');

// Updated MongoDB connection without deprecated options
mongoose.connect('mongodb://localhost:27017/askit')
.then(() => {
    console.log('Connected to MongoDB askit database successfully');
}).catch((err) => {
    console.error('MongoDB connection error:', err);
});

const professorSchema = new mongoose.Schema({
    name: String,
    courses: [String],
    office: String,
    email: String
});

const courseSchema = new mongoose.Schema({
    code: String,
    name: String,
    professors: [String],
    description: String,

});

const Professor = mongoose.model('Professor', professorSchema);
const Course = mongoose.model('Course', courseSchema);

async function getAnswer(question) {
    try {
        // Handle professors list request
        if (question.includes('الدكاترة') || question.includes('الدكتور') || question.includes('الاساتذة')) {
            const professors = await Professor.find({}, 'name office email');
            return "قائمة الدكاترة في كلية تكنولوجيا الحاسوب ونظم المعلومات:\n\n" + professors.map((prof, index) => `${index + 1}. ${prof.name}\n   المكتب: ${prof.office || 'غير محدد'}\n   البريد الإلكتروني: ${prof.email || 'غير محدد'}`).join("\n\n");
        }

        // Handle greetings first
        const greetings = {
            'صباح الخير': 'صباح النور! كيف يمكنني مساعدتك اليوم؟',
            'مساء الخير': 'مساء النور! كيف يمكنني مساعدتك اليوم؟',
            'السلام عليكم': 'وعليكم السلام ورحمة الله وبركاته! كيف يمكنني مساعدتك؟',
            'مرحبا': 'أهلاً وسهلاً! كيف يمكنني مساعدتك؟',
            'اهلا': 'أهلاً وسهلاً! كيف يمكنني مساعدتك؟',
            
            'كيفك': 'تمام وانت؟'
        };

        for (const [pattern, response] of Object.entries(greetings)) {
            if (question.toLowerCase().includes(pattern)) {
                return response;
            }
        }

        // Handle course-specific professor queries
        const courseMatch = question.match(/[A-Z]+[0-9]+/);
        if (courseMatch) {
            const courseCode = courseMatch[0];
            const course = await Course.findOne({ code: courseCode });
            if (course) {
                if (question.includes('من') || question.includes('يدرس')) {
                    return `يدرس مساق ${courseCode} الدكاترة التالية:\n${course.professors.map((prof, index) => `${index + 1}. ${prof}`).join('\n')}`;
                }
                return `معلومات مساق ${courseCode}:\nالمدرسين: ${course.professors.join(' و ')}`;
            }
        }

        // Handle professor queries
        const professorMatch = question.match(/د\.[أ-ي\s]+/);
        if (professorMatch || question.includes('دكتور') || question.includes('استاذ')) {
            let profName = professorMatch ? professorMatch[0].trim() : null;
            
            if (profName) {
                const professors = await Professor.find({
                    name: { $regex: new RegExp(profName, 'i') }
                });
                if (professors && professors.length > 0) {
                    // Aggregate all courses, offices, and emails
                    const allCourses = Array.from(new Set(professors.flatMap(p => p.courses)));
                    const allOffices = Array.from(new Set(professors.map(p => p.office).filter(Boolean)));
                    const allEmails = Array.from(new Set(professors.map(p => p.email).filter(Boolean)));
                    let coursesStr = allCourses.length > 0 ? allCourses.map((c, i) => `${i + 1}. ${c}`).join("<br>") : "غير محدد";
let officeStr = allOffices.length > 0 ? allOffices.join('، ') : "غير محدد";
let emailStr = allEmails.length > 0 ? allEmails.join('، ') : "غير محدد";
return `${professors[0].name} يدرس المساقات التالية:<br>${coursesStr}<br>MAIL: ${emailStr}<br>OFFICE: ${officeStr}`;
                }
            }
        }

        // Handle professor name queries with or without 'د.' prefix
        // Always return office and mail for professor queries
        const profNameMatch = question.match(/^(د\.)?\s*([أ-ي\s]+)$/);
        if (profNameMatch) {
            const nameQuery = profNameMatch[0].replace(/^د\./, '').trim();
            if (nameQuery.length > 3) {
                const professors = await Professor.find({
                    name: { $regex: new RegExp(nameQuery, 'i') }
                });
                if (professors && professors.length > 0) {
                    const allCourses = Array.from(new Set(professors.flatMap(p => p.courses)));
                    const allOffices = Array.from(new Set(professors.map(p => p.office).filter(Boolean)));
                    const allEmails = Array.from(new Set(professors.map(p => p.email).filter(Boolean)));
                    let coursesStr = allCourses.length > 0 ? allCourses.map((c, i) => `${i + 1}. ${c}`).join("<br>") : "غير محدد";
                    let officeStr = allOffices.length > 0 ? allOffices.join('، ') : "غير محدد";
                    let emailStr = allEmails.length > 0 ? allEmails.join('، ') : "غير محدد";
                    return `${professors[0].name} يدرس المساقات التالية:<br>${coursesStr}<br>MAIL: ${emailStr}<br>OFFICE: ${officeStr}`;
                }
            }
        }

        // Handle general queries
        if (question.includes('المساقات المتوفرة')) {
            const courses = await Course.find({}, 'code name');
            return 'المساقات المتوفرة:\n' + courses.map(c => `${c.code} - ${c.name}`).join('\n');
        }

        if (question.includes('الدكاترة')) {
            const professors = await Professor.find({}, 'name office email');
            return "قائمة الدكاترة في كلية تكنولوجيا الحاسوب ونظم المعلومات:\n\n" + professors.map((prof, index) => `${index + 1}. ${prof.name}\n   المكتب: ${prof.office || 'غير محدد'}\n   البريد الإلكتروني: ${prof.email || 'غير محدد'}`).join("\n\n");
        }

        if (question.includes('مساعده','مساعدة')) {
            return 'يمكنني مساعدتك في:\n' +
                   '- معرفة معلومات عن مساق معين (مثال: CS210)\n' +
                   '- معرفة معلومات عن دكتور معين (مثال: د.نهلة شطناوي)\n' +
                   '- عرض قائمة المساقات المتوفرة\n' +
                   '- عرض قائمة الدكاترة';
                    
                   
        }

        return 'عذراً، لم أفهم سؤالك. يمكنك:\n' +
               '1. السؤال عن مساق معين (مثال: من يدرس CS210؟)\n' +
               '2. السؤال عن دكتور معين (مثال: ما هي مساقات د.نهلة شطناوي؟)\n' +
               '3. كتابة "مساعدة" للحصول على قائمة بالخدمات المتوفرة';

    } catch (error) {
        console.error('Error:', error);
        return "عذراً، حدث خطأ في قاعدة البيانات.";
    }
}

module.exports = { getAnswer };
