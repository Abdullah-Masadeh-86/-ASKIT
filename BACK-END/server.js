const express = require('express');
const cors = require('cors');
const path = require('path');
const natural = require('natural');
const Fuse = require('fuse.js');
const stringSimilarity = require('string-similarity');

const app = express();
const port = 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../FRONT-END')));

// Course and professor data
const coursesData = [
  { code: "cis120", name: "مقدمة في نضم المعلومات", prerequisite: "None", description: "An introduction to information systems, covering basic concepts and applications.", professors: ["د.فواز شنيقات", "د.أنس الحايك"] },
  { code: "CS111", name: "برمجه بلغة مختارة", prerequisite: "None", description: "Introduces students to the fundamentals of programming using a high-level language. Focuses on structured programming and problem-solving techniques.", professors: ["د.توفيق العبسي", "د.رغد الدويري", "د.ميس الكوفحي", "د.دانا الخطيب"] },
  { code: "CS111L", name: "مختبر البرمجة بلغة مختارة", prerequisite: "CS111 (corequisite)", description: "A hands-on lab course that reinforces programming basics with weekly exercises and small projects.", professors: ["د.فراس العكور", "د.شهد بطاينة", "د.دانا الخطيب", "د.ميس الكوفحي"] },
  { code: "cs130", name: "أساسيات نظم التشغيل", prerequisite: "CS111", description: "Covers the fundamentals of operating systems including processes, memory management, and file systems.", professors: ["د.سامر عبدون", "د.علاء الخضور"] },
  { code: "cs142", name: "هياكل متقطعه", prerequisite: "MATH101", description: "Introduction to discrete structures and their applications in computer science.", professors: ["د.أنور المصو", "د.فراس العكور"] },
  { code: "cis214", name: "البرمجة المرئية", prerequisite: "CS111", description: "Covers visual programming concepts and tools for building graphical user interfaces.", professors: ["د.حسام ملحم", "د.عدي الرواشدة"] },
  { code: "CIS240", name: "مدخل الى هندسة البرمجيات", prerequisite: "CS210", description: "Introduction to software engineering principles, methodologies, and project management.", professors: ["د.رامي دعسان", "د.مأمون البشايرة", "د.نادر عبيدات", "د.مازن بني ياسين"] },
  { code: "CS210", name: "البرمجة الكينونية", prerequisite: "CS111", description: "Object-oriented programming concepts, design, and implementation.", professors: ["د.أدهم الكساسبة", "د.فرح جرادات", "د.رغد الدويري", "د.سيف العلي"] },
  { code: "CS210L", name: "مختبر البرمجة الكينونية", prerequisite: "CS210", description: "Lab course focusing on object-oriented programming exercises and projects.", professors: ["د.فرح جرادات"] },
  { code: "cs220", name: "تصميز منطق الحاسوب", prerequisite: "CS111", description: "Covers digital logic design and computer organization basics.", professors: ["د.رغد الدويري"] },
  { code: "cs225", name: "مختبر هيكلية الحاسوب", prerequisite: "cs220", description: "Lab course for computer architecture and logic design.", professors: ["د.دانا الخطيب"] },
  { code: "CS250", name: "هيكلية البيانات", prerequisite: "CS142", description: "Introduction to data structures and their algorithms.", professors: ["د.شهد بطاينة"] },
  { code: "CS281", name: "نظم الوسائط المتعددة", prerequisite: "CS111", description: "Covers multimedia systems, formats, and applications.", professors: ["د.قصي القيسي", "د.يزيد عياش"] },
  { code: "CYS230", name: "مبادئ الأمن السيبراني", prerequisite: "CS111", description: "Principles and practices of cybersecurity and information assurance.", professors: ["د.طارق عويدات", "د.ديما طلافحة", "د.إيهاب الشلبي", "د.رنا الزريقات", "د.سيف جرار", "د.ندى السلمان"] },
  { code: "BIT221", name: "الجوانب القانونية في تكنولوجيا المعلومات", prerequisite: "None", description: "Legal aspects and regulations in information technology.", professors: ["د.مروان ياسين"] },
  { code: "CIS260", name: "الجوانب القانونية في تكنولوجيا المعلومات", prerequisite: "None", description: "Legal aspects and regulations in information technology.", professors: ["د.ليلى الكرمي"] },
  { code: "CIS260", name: "نظم قواعد البيانات", prerequisite: "CS111", description: "Introduction to database systems, design, and SQL.", professors: ["د.حسام ملحم", "د.عدي الرواشدة", "د.بهاء شطناوي"] },
  { code: "BIT222", name: "ريادة الأعمال في تكنولوجيا المعلومات", prerequisite: "None", description: "Entrepreneurship concepts in the field of information technology.", professors: ["د.ليلى الكرمي"] },
  { code: "CIS342", name: "تحليل وتصميم النظم", prerequisite: "CIS240", description: "Systems analysis and design methodologies and tools.", professors: ["د.رامي دعسان"] },
  { code: "CS310", name: "برمجة متقدمة", prerequisite: "CS210", description: "Advanced programming topics and techniques.", professors: ["د.يزن شاهين"] },
  { code: "CS332", name: "تراسل البيانات والشبكات", prerequisite: "CYS230", description: "Data communication and computer networking fundamentals.", professors: ["د.هالة الزعبي", "د.سيف العلي"] },
  { code: "CS332L", name: "مختبر تراسل البيانات والشبكات", prerequisite: "CS332", description: "Lab course for data communication and networking.", professors: ["د.ميس الكوفحي"] },
  { code: "CS342", name: "النظرية الاحتسابية", prerequisite: "CS142", description: "Theory of computation and formal languages.", professors: ["د.أنور المصو"] },
  { code: "CS351", name: "تحليل وتصميم الخوارزميات", prerequisite: "CS250,CS142", description: "Algorithm analysis and design techniques.", professors: ["د.بلال عطية"] },
  { code: "CS376", name: "الذكاء الاصطناعي", prerequisite: "CS351", description: "Introduction to artificial intelligence concepts and applications.", professors: ["د.سامر عبدون"] },
  { code: "CS331", name: "نظم التشغيل", prerequisite: "cs130", description: "Operating systems concepts and design.", professors: ["د.مهند زيادات"] },
  { code: "CS380", name: "الرسم بالحاسوب", prerequisite: "CS250", description: "Computer graphics principles and programming.", professors: ["د.بلال عطية"] },
  { code: "CS360", name: "الشبكات اللاسلكية", prerequisite: "CS332", description: "Wireless networking technologies and protocols.", professors: ["د.سيف العلي"] },
  { code: "BIT381", name: "تطوير تطبيقات الانترنت (1)", prerequisite: "CS260", description: "Web application development fundamentals.", professors: ["د.ليلى الكرمي", "د.مروان ياسين", "د.باسل حرب", "د.رنا العيساوي", "د.ندى السلمان"] },
  { code: "CIS382", name: "الحوسبة السحابية", prerequisite: "CS332,CIS260", description: "Cloud computing concepts and services.", professors: ["د.هيثم مقدادي"] },
  { code: "BIT481", name: "تطوير تطبيقات الانترنت (2)", prerequisite: "BIT381", description: "Advanced web application development topics.", professors: ["د.باسل حرب", "د.خالد العمري"] },
  { code: "CS411", name: "برمجة تطبيقات الهواتف الذكية", prerequisite: "CS310,CS130", description: "Mobile application programming and development.", professors: ["د.يزيد عياش"] },
  { code: "CS432", name: "معمارية الحاسوب", prerequisite: "CS225", description: "Computer architecture and organization.", professors: ["د.أنور المصو"] },
  { code: "CS499A", name: "مشـــروع تخرج", prerequisite: "Completion of 90 credit hours", description: "Graduation project course.", professors: ["د.مهند زيادات", "د.فراس العكور"], note: "متطلب: إتمام 90 ساعة معتمدة" },
  { code: "CS499B", name: "مشـــروع تخرج", prerequisite: "CS499A", description: "Graduation project continuation.", professors: ["د.مهند زيادات", "د.هالة الزعبي", "د.سامر عبدون"] },
  { code: "CS492", name: "موضوعات خاصة", prerequisite: "Completion of 90 credit hours", description: "Special topics in computer science.", professors: ["د.يزيد عياش"], note: "متطلب: إتمام 90 ساعة معتمدة" },
  { code: "CS453", name: "حل المشكلات", prerequisite: "CS351", description: "Problem solving strategies and techniques.", professors: ["د.أدهم الكساسبة"] } 
];

// Generate professors data from courses
const professorsMap = new Map();
coursesData.forEach(course => {
  course.professors.forEach(prof => {
    if (!professorsMap.has(prof)) {
      professorsMap.set(prof, []);
    }
    professorsMap.get(prof).push(course.code + " - " + course.name);
  });
});

// Add office and mail info for professors
const professorsInfo = {
  "د.فواز شنيقات": { office: "Building A, Room 101", mail: "fawaz@example.com" },
  "د.أنس الحايك": { office: "Building A, Room 102", mail: "anas@example.com" },
  "د.توفيق العبسي": { office: "Building B, Room 201", mail: "tawfiq@example.com" },
  "د.رغد الدويري": { office: "Building B, Room 202", mail: "raghad@example.com" },
  "د.ميس الكوفحي": { office: "Building C, Room 301", mail: "mais@example.com" },
  "د.دانا الخطيب": { office: "Building C, Room 302", mail: "dana@example.com" },
  "د.فراس العكور": { office: "Building D, Room 401", mail: "firas@example.com" },
  "د.شهد بطاينة": { office: "Building D, Room 402", mail: "shahd@example.com" },
  "د.سامر عبدون": { office: "Building E, Room 501", mail: "samer@example.com" },
  "د.علاء الخضور": { office: "Building E, Room 502", mail: "alaa@example.com" },
  // Add more professors as needed
};

// Convert to array with office and mail info
const professorsData = Array.from(professorsMap.entries()).map(([name, courses]) => ({
  name,
  courses,
  office: professorsInfo[name] ? professorsInfo[name].office : "غير متوفر",
  mail: professorsInfo[name] ? professorsInfo[name].mail : "غير متوفر"
}));

// NLP Enhancements
//////////////////////////////////////////////
// 1. Intent Recognition
const intents = {
  greeting: ['كيفك' ,'صباح الخير', 'مساء الخير', 'السلام عليكم', 'مرحبا', 'اهلا', 'هلا'],
  courseInfo: ['معلومات', 'ماذا', 'ما هو', 'عن مساق', 'عن مادة'],
  courseInstructor: ['من يدرس', 'من الذي يدرس', 'دكتور المساق', 'استاذ المساق', 'مدرس المساق'],
  professorCourses: ['ماذا يدرس', 'ما هي مساقات', 'ما هي مواد', 'ما يدرسه'],
  listCourses: ['المساقات', 'المواد', 'قائمة المساقات', 'جميع المساقات'],
  listProfessors: ['الدكاترة', 'الاساتذة', 'المدرسين', 'قائمة الدكاترة'],
  help: ['مساعده','مساعدة', 'ماذا يمكنك', 'ماذا تستطيع', 'كيف استخدم'],
  recommendProfessor: ['افضل دكتور', 'انصحني', 'اقترح', 'من الافضل', 'افضل استاذ', 'توصية']
};

// Function to detect intent
function detectIntent(message) {
  let highestScore = 0;
  let detectedIntent = null;
  
  for (const [intent, patterns] of Object.entries(intents)) {
    for (const pattern of patterns) {
      if (message.includes(pattern)) {
        const score = pattern.length / message.length;
        if (score > highestScore) {
          highestScore = score;
          detectedIntent = intent;
        }
      }
    }
  }
  
  return detectedIntent;
}

// 2. Entity Extraction
// Helper: Binary search for course by code (assumes coursesData is sorted by code)
function binarySearchCourseByCode(code) {
  let left = 0;
  let right = coursesData.length - 1;
  code = code.toLowerCase();
  while (left <= right) {
    const mid = Math.floor((left + right) / 2);
    const midCode = coursesData[mid].code.toLowerCase();
    if (midCode === code) return coursesData[mid];
    if (midCode < code) left = mid + 1;
    else right = mid - 1;
  }
  return null;
}

function extractCourseCode(message) {
  // Regular expression for course codes
  const codeMatch = message.match(/[A-Za-z]+[0-9]+[A-Za-z]?/i);
  if (codeMatch) {
    const found = binarySearchCourseByCode(codeMatch[0]);
    if (found) return found.code.toLowerCase();
  }
  // Fuzzy match for course codes
  for (const course of coursesData) {
    if (message.includes(course.code.toLowerCase())) {
      return course.code.toLowerCase();
    }
  }
  return null;
}

// Function to extract professor name
function extractProfessorName(message) {
  // Check for د. pattern
  const drMatch = message.match(/د\.[أ-ي\s]+/);
  if (drMatch) {
    return drMatch[0].trim();
  }
  
  // Create Fuse instance for fuzzy matching professor names
  const fuse = new Fuse(professorsData, {
    keys: ['name'],
    includeScore: true,
    threshold: 0.4
  });
  
  // Remove common words to isolate potential professor name
  const cleanMessage = message
    .replace(/دكتور|الدكتور|د\.|استاذ|الاستاذ|مساقات|مواد|يدرس|ما هي/g, '')
    .trim();
  
  const results = fuse.search(cleanMessage);
  if (results.length > 0 && results[0].score < 0.6) {
    return results[0].item.name;
  }
  
  // Try direct matching with professor names without د.
  for (const prof of professorsData) {
    const nameWithoutPrefix = prof.name.replace('د.', '').trim();
    if (message.includes(nameWithoutPrefix)) {
      return prof.name;
    }
  }
  
  return null;
}

// Modify the chat endpoint to handle professor information requests
app.post('/api/chat', (req, res) => {
  try {
    console.log('Received request:', req.body);
    // Add fuzzy normalization for common spelling mistakes
    function normalizeMessage(message) {
      // Simple replacements for common greeting typos
      const typoMap = {
        "مرحيا": "مرحبا",
        "مراحي": "مرحبا",
        "مرجبا": "مرحبا",
        "مرخبا": "مرحبا",
        "مراحبا": "مرحبا",
        "مراحب": "مرحبا",
        "مراحباً": "مرحبا",
        "هلاو": "هلا",
        "هلاا": "هلا",
        "هلااا": "هلا",
        "اهلن": "اهلا",
        "اهلاا": "اهلا"
        // Add more as needed
      };
      let normalized = message;
      for (const [wrong, correct] of Object.entries(typoMap)) {
        normalized = normalized.replace(new RegExp(wrong, 'gi'), correct);
      }
      return normalized;
    }
    const message = normalizeMessage(req.body.message);
    
    if (!message) {
      return res.status(400).json({ response: 'No message provided' });
    }
    
    let response;
    
    // Detect intent
    const intent = detectIntent(message);
    console.log('Detected intent:', intent);
    
    // Process based on intent
    switch (intent) {
      case 'greeting':
        if (message.includes('صباح الخير')) {
          response = 'صباح النور! كيف يمكنني مساعدتك اليوم؟';
        } else if (message.includes('مساء الخير')) {
          response = 'مساء النور! كيف يمكنني مساعدتك اليوم؟';
        } else if (message.includes('السلام عليكم')) {
          response = 'وعليكم السلام ورحمة الله وبركاته! كيف يمكنني مساعدتك؟';
          } else if (message.includes('كيفك')) {
          response = 'تمام,انا بخير وانت؟';
        
        } else {
          response = 'أهلاً وسهلاً! كيف يمكنني مساعدتك؟';
        }
        break;
        
      case 'courseInfo':
      case 'courseInstructor':
        const courseCodeInfo = extractCourseCode(message);
        if (courseCodeInfo) {
          const course = findCourseByFuzzyCode(courseCodeInfo);
          if (course) {
            // Check for prerequisite keywords
            if (message.includes('متطلب') || message.includes('المتطلب')) {
              if (course.prerequisite && course.prerequisite !== 'None') {
                response = `المتطلب السابق لمساق ${course.code} (${course.name}): ${course.prerequisite}`;
              } else {
                response = `مساق ${course.code} (${course.name}) لا يوجد له متطلب سابق.`;
              }
            } else if (message.includes('وصف') || message.includes('اهداف') || message.includes('هدف') || message.includes('description')) {
              if (course.description) {
                response = `وصف مساق ${course.code} (${course.name}): ${course.description}`;
              } else {
                response = `عذراً، لا يوجد وصف متوفر لمساق ${course.code} (${course.name}) حالياً.`;
              }
            } else {
              // Use the course information
              response = `معلومات مساق ${course.code}:
اسم المساق: ${course.name}
المدرسين: ${course.professors.join('، ')}`;
              if (course.prerequisite && course.prerequisite !== 'None') {
                response += `\nالمتطلب السابق: ${course.prerequisite}`;
              }
              if (course.description) {
                response += `\nالوصف: ${course.description}`;
              }
              if (course.note) {
                response += `\nملاحظة: ${course.note}`;
              }
            }
          } else {
            response = "عذراً، لم أجد معلومات عن المساق المطلوب.";
          }
        } else {
          response = "عذراً، لم أستطع تحديد رمز المساق في سؤالك. يرجى ذكر رمز المساق بوضوح (مثال: CS210).";
        }
        break;
        
      case 'professorCourses':
        // Check for professor name
        const profName = extractProfessorName(message);
        if (profName) {
          const professor = professorsData.find(p => p.name === profName);
          if (professor) {
            response = `${professor.name} يدرس المساقات التالية:\n\n` + 
                       professor.courses.map((course, i) => `${i+1}. ${course}`).join('\n') +
                       `\n\nمكتب: ${professor.office}\nالبريد الإلكتروني: ${professor.mail}`;
          } else {
            response = `عذراً، لم أجد معلومات عن ${profName}`;
          }
        } else {
          response = 'عذراً، لم أستطع تحديد اسم الدكتور في سؤالك. يرجى ذكر اسم الدكتور بوضوح.';
        }
        break;
        
      case 'listCourses':
        response = "قائمة المساقات المتوفرة:\n\n" + 
                   coursesData.map((course, i) => `${i+1}. ${course.code} - ${course.name}`).join('\n');
        break;
        
      case 'listProfessors':
        response = "قائمة الدكاترة في كلية تكنولوجيا الحاسوب ونظم المعلومات:\n\n" + 
                   professorsData.map((prof, i) => `${i+1}. ${prof.name}`).join('\n');
        break;
        
      case 'help':
        response = "يمكنني مساعدتك في:\n\n" +
                   "1. معرفة من يدرس مساق معين (مثال: من يدرس CS210؟)\n" +
                   "2. معرفة معلومات عن مساق معين (مثال: CS210)\n" +
                   "3. معرفة المساقات التي يدرسها دكتور معين (مثال: ما هي مساقات د.رغد الدويري؟)\n" +
                   "4. عرض قائمة المساقات المتوفرة (اكتب: ما هي المساقات؟)\n" +
                   "5. عرض قائمة الدكاترة (اكتب: من هم الدكاترة؟)\n" +
                   "6. الحصول على توصية بأفضل دكتور لمساق معين (مثال: افضل دكتور لمساق CS210)";
                   
        break;
        
      case 'recommendProfessor':
        const courseCodeRecommend = extractCourseCode(message);
        if (courseCodeRecommend) {
          const course = coursesData.find(c => c.code.toLowerCase() === courseCodeRecommend);
          if (course && course.professors && course.professors.length > 0) {
            // جمع تقييمات جميع الدكاترة لهذا المساق
            const ratingsList = course.professors.map((profName, idx) => {
              const prof = professorsData.find(p => p.name === profName);
              const avg = prof && prof.avg ? prof.avg : 0;
              const availability = prof && prof.availability ? prof.availability : null;
              return { idx: idx + 1, name: profName, avg, availability };
            });
            // ترتيب الدكاترة حسب التقييم
            ratingsList.sort((a, b) => b.avg - a.avg);
            // أفضل دكتور
            const best = ratingsList[0];
            // بناء نص التقييمات
            const allRatings = ratingsList.map(r => `${r.idx}.${r.name} ${r.avg}`).join(' ,');
            // تحقق إذا كان الدكتور غير متاح
            const unavailableNames = ["د.سيف العلي", "د.باسل حرب", "د.هالة الزعبي"];
            if (best.availability || unavailableNames.includes(best.name)) {
              // ابحث عن الدكتور التالي المتاح
              const nextAvailable = ratingsList.find(r => !r.availability && !unavailableNames.includes(r.name) && r.name !== best.name);
              if (nextAvailable) {
                response = `ملاحظة: ${best.name} قد لا يتوفر في الفصل القادم. بناء على متوسط العلامات، يمكنك اختيار ${nextAvailable.name} حيث أن متوسط علامات طلابه هو ${nextAvailable.avg} . تقييمات جميع الدكاترة ${allRatings}`;
              } else {
                response = `ملاحظة: ${best.name} قد لا يتوفر في الفصل القادم. لا يوجد دكتور متاح آخر حالياً. تقييمات جميع الدكاترة ${allRatings}`;
              }
            } else {
              response = `بناء على متوسط العلامات, انصحك بدراسة مساق ${course.code} عند ${best.name} حيث ان متوسط علامات طلابه هو ${best.avg} . تقييمات جميع الدكاترة ${allRatings}`;
            }
          } else {
            response = `عذراً، لا توجد معلومات كافية عن الدكاترة لمساق ${courseCodeRecommend}`;
          }
        } else {
          response = 'عذراً، لم أتمكن من تحديد المساق المطلوب.';
        }
        break;
        
      default:
        // Fallback to traditional pattern matching for course codes
        const extractedCourseCode = extractCourseCode(message);
        if (extractedCourseCode) {
          const course = findCourseByFuzzyCode(extractedCourseCode);
          if (course) {
            if (message.includes('من') || message.includes('يدرس')) {
              response = `يدرس مساق ${course.code} (${course.name}) الدكاترة التالية:\n\n` + 
                         course.professors.map((prof, i) => `${i+1}. ${prof}`).join('\n');
              // Add note if available
              if (course.note) {
                response += `\n\nملاحظة: ${course.note}`;
              }
            } else {
              response = `معلومات مساق ${course.code}:\nاسم المساق: ${course.name}\nالمدرسين: ${course.professors.join('، ')}`;
              // Add note if available
              if (course.note) {
                response += `\nملاحظة: ${course.note}`;
              }
            }
          } else {
            response = `عذراً، لم أجد معلومات عن مساق ${extractedCourseCode}`;
          }
        } 
        // Check for professor name
        else if (message.includes('دكتور') || message.includes('الدكتور') || message.includes('د.')) {
          const profName = extractProfessorName(message);
          if (profName) {
            const professor = professorsData.find(p => p.name === profName);
            if (professor) {
              response = `${professor.name} يدرس المساقات التالية:\n\n` + 
                         professor.courses.map((course, i) => `${i+1}. ${course}`).join('\n') +
                         `\n\nمكتب: ${professor.office}\nالبريد الإلكتروني: ${professor.mail}`;
            } else {
              response = `عذراً، لم أجد معلومات عن ${profName}`;
            }
          } else {
            response = 'عذراً، لم أستطع تحديد اسم الدكتور في سؤالك. يرجى ذكر اسم الدكتور بوضوح.';
          }
        } else {
          // Default response
          response = "عذراً، لم أفهم سؤالك. يمكنك كتابة 'مساعدة' للصول على قائمة بالأسئلة التي يمكنني الإجابة عليها.";
        }
    }
    
    console.log('Sending response:', response);
    res.json({ response });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ response: 'عذراً، حدث خطأ في معالجة الرسالة' });
  }
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});

// Add professor ratings data
const professorRatings = [
  { "name": "د.باسل حرب", "avg": 82, "availability": "غير متاح في الفصل الحالي" },
  { "name": "د.ليلى الكرمي", "avg": 74 },
  { "name": "د.مروان ياسين", "avg": 89 },
  { "name": "د.رنا العيساوي", "avg": 77 },
  { "name": "د.ندى السلمان", "avg": 84 },
  { "name": "د.خالد العمري", "avg": 80 },
  { "name": "د.أنس الحايك", "avg": 75 },
  { "name": "د.يزن شاهين", "avg": 78 },
  { "name": "د.سامر عبدون", "avg": 85 },
  { "name": "د.دانا الخطيب", "avg": 71 },
  { "name": "د.فرح جرادات", "avg": 76 },
  { "name": "د.هالة الزعبي", "avg": 73 },
  { "name": "د.فواز شنيقات", "avg": 81 },
  { "name": "د.حسام ملحم", "avg": 79 },
  { "name": "د.عدي الرواشدة", "avg": 82 },
  { "name": "د.رامي دعسان", "avg": 77 },
  { "name": "د.مأمون البشايرة", "avg": 83 },
  { "name": "د.نادر عبيدات", "avg": 75 },
  { "name": "د.مازن بني ياسين", "avg": 88 },
  { "name": "د.بهاء شطناوي", "avg": 72 },
  { "name": "د.هيثم مقدادي", "avg": 79 },
  { "name": "د.أسامة الخليل", "avg": 81 },
  { "name": "د.ميس الكوفحي", "avg": 70 },
  { "name": "د.رغد الدويري", "avg": 73 },
  { "name": "د.توفيق العبسي", "avg": 86 },
  { "name": "د.فراس العكور", "avg": 84 },
  { "name": "د.شهد بطاينة", "avg": 75 },
  { "name": "د.علاء الخضور", "avg": 78 },
  { "name": "د.أنور المصو", "avg": 74 },
  { "name": "د.أدهم الكساسبة", "avg": 80 },
  { "name": "د.سيف العلي", "avg": 76, "availability": "غير متاح في الفصل الحالي" },
  { "name": "د.قصي القيسي", "avg": 82, "availability": "غير متاح في الفصل الحالي" },
  { "name": "د.يزيد عياش", "avg": 79 },
  { "name": "د.مهند زيادات", "avg": 83 },
  { "name": "د.بلال عطية", "avg": 77 },
  { "name": "د.طارق عويدات", "avg": 80 },
  { "name": "د.ديما طلافحة", "avg": 71 },
  { "name": "د.إيهاب الشلبي", "avg": 85 },
  { "name": "د.رنا الزريقات", "avg": 74 },
  { "name": "د.سيف جرار", "avg": 86 }
];

// Merge professor ratings with professor data
professorsData.forEach(professor => {
  const rating = professorRatings.find(p => p.name === professor.name);
  if (rating) {
    professor.avg = rating.avg;
    if (rating.availability) {
      professor.availability = rating.availability;
    }
  }
});

// Function to get the best professor for a course
function getBestProfessorForCourse(courseCode) {
  const course = coursesData.find(c => c.code.toLowerCase() === courseCode.toLowerCase());
  if (!course) {
    return null;
  }
  if (!course || !course.professors || course.professors.length === 0) {
    return null;
  }
  
  // Get ratings for all professors teaching this course
  const professorRatings = course.professors.map(profName => {
    const prof = professorsData.find(p => p.name === profName);
    if (!prof) {
      return { name: profName, avg: 0, availability: null };
    }
    return {
      name: profName,
      avg: prof && prof.avg ? prof.avg : 0,
      availability: prof && prof.availability ? prof.availability : null
    };
  });
  
  // Filter available professors first
  const availableProfessors = professorRatings.filter(prof => !prof.availability);
  
  // If there are available professors, sort them by rating
  if (availableProfessors.length > 0) {
    availableProfessors.sort((a, b) => b.avg - a.avg);
    return availableProfessors[0];
  }
  
  // Otherwise, sort all professors by rating
  professorRatings.sort((a, b) => b.avg - a.avg);
  return professorRatings[0];
}

// Add this function before your app.post('/api/chat', ...) route
function findCourseByFuzzyCode(courseCode) {
  const fuse = new Fuse(coursesData, {
    keys: ['code', 'name'],
    includeScore: true,
    threshold: 0.4
  });
  const results = fuse.search(courseCode);
  if (results.length > 0 && results[0].score < 0.6) {
    return results[0].item;
  }
  return null;
}

// Function to get the best professor for each course
function getBestProfessorForAllCourses() {
  return coursesData.map(course => {
    // Get all professors for this course with their ratings
    const profsWithRatings = course.professors.map(profName => {
      const prof = professorsData.find(p => p.name === profName);
      return {
        name: profName,
        avg: prof && prof.avg ? prof.avg : 0,
        availability: prof && prof.availability ? prof.availability : null
      };
    });

    // Prefer available professors
    const availableProfs = profsWithRatings.filter(p => !p.availability);
    const sortedProfs = (availableProfs.length > 0 ? availableProfs : profsWithRatings)
      .sort((a, b) => b.avg - a.avg);

    return {
      course: course.code,
      courseName: course.name,
      bestProfessor: sortedProfs[0] ? sortedProfs[0].name : null,
      rating: sortedProfs[0] ? sortedProfs[0].avg : null,
      availability: sortedProfs[0] ? (sortedProfs[0].availability || "متاح") : null
    };
  });
}

// Example usage: print best professor for each course
const bestProfs = getBestProfessorForAllCourses();
console.log("Best professor for each course:");
bestProfs.forEach(item => {
  console.log(`${item.course} - ${item.courseName}: ${item.bestProfessor} (Rating: ${item.rating}, Availability: ${item.availability})`);
});
