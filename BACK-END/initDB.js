const mongoose = require('mongoose');

// Define schemas and models directly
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
    description: String
});

const Professor = mongoose.model('Professor', professorSchema);
const Course = mongoose.model('Course', courseSchema);

async function initializeDatabase() {
    try {
        await mongoose.connect('mongodb://localhost:27017/askit', {
            useNewUrlParser: true,
            useUnifiedTopology: true
        });

        // Clear existing data
        await Professor.deleteMany({});
        await Course.deleteMany({});

        // Add professors with more details
        const professorsData = [
            { name: "د.فواز شنيقات", courses: ["cis120"], office: "IT 101", email: "fawaz1@univ.edu" },
            { name: "د.أنس الحايك", courses: ["cis120"], office: "IT 102", email: "anas2@univ.edu" },
            { name: "د.توفيق العبسي", courses: ["CS111"], office: "IT 103", email: "taoufiq3@univ.edu" },
            { name: "د.رغد الدويري", courses: ["CS111", "CS210", "cs220"], office: "IT 104", email: "raghad4@univ.edu" },
            { name: "د.ميس الكوفحي", courses: ["CS111", "CS111L", "CS332L"], office: "IT 105", email: "mais5@univ.edu" },
            { name: "د.دانا الخطيب", courses: ["CS111", "CS111L", "cs225"], office: "IT 106", email: "dana6@univ.edu" },
            { name: "د.فراس العكور", courses: ["CS111L", "cs142", "CS499A"], office: "IT 107", email: "feras7@univ.edu" },
            { name: "د.شهد بطاينة", courses: ["CS111L", "CS250"], office: "IT 108", email: "shahd8@univ.edu" },
            { name: "د.سامر عبدون", courses: ["cs130", "CS376", "CS499B"], office: "IT 109", email: "samer9@univ.edu" },
            { name: "د.علاء الخضور", courses: ["cs130"], office: "IT 110", email: "alaa10@univ.edu" },
            { name: "د.أنور المصو", courses: ["cs142", "CS342", "CS432"], office: "IT 111", email: "anwar11@univ.edu" },
            { name: "د.حسام ملحم", courses: ["cis214", "CIS260"], office: "IT 112", email: "hossam12@univ.edu" },
            { name: "د.عدي الرواشدة", courses: ["cis214", "CIS260"], office: "IT 113", email: "odai13@univ.edu" },
            { name: "د.رامي دعسان", courses: ["CIS240", "CIS342"], office: "IT 114", email: "rami14@univ.edu" },
            { name: "د.مأمون البشايرة", courses: ["CIS240"], office: "IT 115", email: "maamoun15@univ.edu" },
            { name: "د.نادر عبيدات", courses: ["CIS240"], office: "IT 116", email: "nader16@univ.edu" },
            { name: "د.مازن بني ياسين", courses: ["CIS240"], office: "IT 117", email: "mazen17@univ.edu" },
            { name: "د.أدهم الكساسبة", courses: ["CS210", "CS453"], office: "IT 118", email: "adham18@univ.edu" },
            { name: "د.فرح جرادات", courses: ["CS210", "CS210L"], office: "IT 119", email: "farah19@univ.edu" },
            { name: "د.سيف العلي", courses: ["CS210", "CS332", "CS360"], office: "IT 120", email: "saif20@univ.edu" },
            { name: "د.رغد الدويري", courses: ["cs220"], office: "IT 121", email: "raghad21@univ.edu" },
            { name: "د.دانا الخطيب", courses: ["cs225"], office: "IT 122", email: "dana22@univ.edu" },
            { name: "د.شهد بطاينة", courses: ["CS250"], office: "IT 123", email: "shahd23@univ.edu" },
            { name: "د.قصي القيسي", courses: ["CS281"], office: "IT 124", email: "qossai24@univ.edu" },
            { name: "د.يزيد عياش", courses: ["CS281", "CS411", "CS492"], office: "IT 125", email: "yazeed25@univ.edu" },
            { name: "د.طارق عويدات", courses: ["CYS230"], office: "IT 126", email: "tareq26@univ.edu" },
            { name: "د.ديما طلافحة", courses: ["CYS230"], office: "IT 127", email: "dima27@univ.edu" },
            { name: "د.إيهاب الشلبي", courses: ["CYS230"], office: "IT 128", email: "ehab28@univ.edu" },
            { name: "د.رنا الزريقات", courses: ["CYS230"], office: "IT 129", email: "rana29@univ.edu" },
            { name: "د.سيف جرار", courses: ["CYS230"], office: "IT 130", email: "saif30@univ.edu" },
            { name: "د.ندى السلمان", courses: ["CYS230", "BIT381"], office: "IT 131", email: "nada31@univ.edu" },
            { name: "د.مروان ياسين", courses: ["BIT221", "BIT381"], office: "IT 132", email: "marwan32@univ.edu" },
            { name: "د.ليلى الكرمي", courses: ["CIS260", "BIT222", "BIT381"], office: "IT 133", email: "layla33@univ.edu" },
            { name: "د.بهاء شطناوي", courses: ["CIS260"], office: "IT 134", email: "bahaa34@univ.edu" },
            { name: "د.رنا العيساوي", courses: ["BIT381"], office: "IT 135", email: "rana35@univ.edu" },
            { name: "د.باسل حرب", courses: ["BIT381", "BIT481"], office: "IT 136", email: "basel36@univ.edu" },
            { name: "د.هيثم مقدادي", courses: ["CIS382"], office: "IT 137", email: "haitham37@univ.edu" },
            { name: "د.خالد العمري", courses: ["BIT481"], office: "IT 138", email: "khaled38@univ.edu" },
            { name: "د.هالة الزعبي", courses: ["CS332", "CS499B"], office: "IT 139", email: "hala39@univ.edu" },
            { name: "د.بلال عطية", courses: ["CS351", "CS380"], office: "IT 140", email: "bilal40@univ.edu" },
            { name: "د.مهند زيادات", courses: ["CS331", "CS499A", "CS499B"], office: "IT 141", email: "mohanad41@univ.edu" }
        ];

        // Add courses with more details
        const coursesData = [
            {
                code: "CS210",
                name: "Object-Oriented Programming",
                professors: ["د.نهلة شطناوي", "د.محمد حمدان", "د.طارق درادكة"],
                description: "مساق البرمجة كائنية التوجه باستخدام لغة جافا"
            },
            // Add all other courses with their details
        ];

        await Professor.insertMany(professorsData);
        await Course.insertMany(coursesData);

        console.log('Database initialized successfully');
    } catch (error) {
        console.error('Error initializing database:', error);
    } finally {
        mongoose.disconnect();
    }
}

initializeDatabase();