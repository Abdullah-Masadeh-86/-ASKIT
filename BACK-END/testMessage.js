const { getAnswer } = require('./database');

async function testProfessorQueries() {
    console.log('Testing professor queries...');
    
    // Test different variations of professor name queries
    const testQueries = [
        'رغد الدويري',
        'د.رغد الدويري', 
        'نهلة شطناوي',
        'د.نهلة شطناوي',
        'سامر عبدون',
        'د.سامر عبدون'
    ];
    
    for (const query of testQueries) {
        console.log(`\n--- Testing query: "${query}" ---`);
        try {
            const result = await getAnswer(query);
            console.log('Result:', result);
        } catch (error) {
            console.error('Error:', error);
        }
    }
    
    process.exit(0);
}

testProfessorQueries();
