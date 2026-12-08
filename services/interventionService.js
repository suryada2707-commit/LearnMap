
const interventionMap = {
    LIT_LETTER: {
        title: 'Letter Recognition Practice',
        objective: 'Improve recognition and identification of letters.',
        activities: [
            'Match uppercase letters with lowercase letters.',
            'Identify a letter when it is shown randomly.',
            'Sort cards according to the letters they contain.'
        ],
        materials: ['Alphabet cards', 'Letter worksheet', 'Pencil'],
        duration: '15–20 minutes',
        group: 'Literacy'
    },

    LIT_WORD: {
        title: 'Simple Word Reading',
        objective: 'Build confidence in reading familiar and simple words.',
        activities: [
            'Read simple two and three-letter words.',
            'Match words with corresponding pictures.',
            'Read a short list of familiar words aloud.'
        ],
        materials: ['Word cards', 'Picture cards', 'Reading worksheet'],
        duration: '15–20 minutes',
        group: 'Literacy'
    },

    LIT_FLUENCY: {
        title: 'Guided Reading Fluency',
        objective: 'Practise accurate and smoother reading.',
        activities: [
            'Read a short age-appropriate passage with teacher guidance.',
            'Repeat reading of the same passage.',
            'Practise reading sentences with appropriate pauses.'
        ],
        materials: ['Short reading passage', 'Reading worksheet'],
        duration: '15–20 minutes',
        group: 'Literacy'
    },

    LIT_COMPREHENSION: {
        title: 'Reading Comprehension Practice',
        objective: 'Improve understanding of short written passages.',
        activities: [
            'Read a short story or passage.',
            'Answer who, what, where and why questions.',
            'Arrange events from the passage in order.'
        ],
        materials: ['Short story', 'Comprehension worksheet', 'Pencil'],
        duration: '20 minutes',
        group: 'Literacy'
    },

    NUM_RECOGNITION: {
        title: 'Number Recognition Practice',
        objective: 'Improve identification and understanding of numbers.',
        activities: [
            'Identify numbers shown randomly.',
            'Match number cards with quantities of objects.',
            'Write numbers dictated by the teacher.'
        ],
        materials: ['Number cards', 'Counting objects', 'Worksheet'],
        duration: '15–20 minutes',
        group: 'Numeracy'
    },

    NUM_COMPARISON: {
        title: 'Number Comparison',
        objective: 'Understand and compare numerical values.',
        activities: [
            'Compare two numbers using greater than and less than.',
            'Arrange number cards in ascending order.',
            'Arrange number cards in descending order.'
        ],
        materials: ['Number cards', 'Number line', 'Worksheet'],
        duration: '15–20 minutes',
        group: 'Numeracy'
    },

    NUM_ADDITION: {
        title: 'Addition Practice',
        objective: 'Strengthen basic addition skills.',
        activities: [
            'Add numbers using physical objects.',
            'Practise simple addition problems.',
            'Solve addition problems using a number line.'
        ],
        materials: ['Counting objects', 'Number line', 'Addition worksheet'],
        duration: '20 minutes',
        group: 'Numeracy'
    },

    NUM_SUBTRACTION: {
        title: 'Subtraction Practice',
        objective: 'Understand subtraction as taking away.',
        activities: [
            'Practise subtraction using physical objects.',
            'Use a number line to subtract numbers.',
            'Solve simple subtraction word problems.'
        ],
        materials: ['Counting objects', 'Number line', 'Subtraction worksheet'],
        duration: '20 minutes',
        group: 'Numeracy'
    }
};

// Match a learning metric with its intervention
function getIntervention(metricCode) {
    return interventionMap[metricCode] || null;
}

module.exports = {
    getIntervention
};
