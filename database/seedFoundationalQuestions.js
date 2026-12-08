const db = require('./db');

console.log('Starting LearnMap foundational question seeding...');

// Helper function for bilingual questions.
const q = (
    type,
    en,
    ta,
    answerEn,
    answerTa,
    explanationEn,
    explanationTa,
    optionsEn = null,
    optionsTa = null,
    instructionsEn = null,
    instructionsTa = null
) => ({
    type,
    en,
    ta,
    answerEn,
    answerTa,
    explanationEn,
    explanationTa,
    optionsEn,
    optionsTa,
    instructionsEn,
    instructionsTa
});

const questionBank = {
    // 1. LETTER RECOGNITION
    LIT_LETTER: {
        Beginner: [
            q('multiple_choice', 'Which letter comes first in the English alphabet?', 'ஆங்கில எழுத்துக்களில் முதலில் வரும் எழுத்து எது?', 'A', 'A', 'A is the first letter.', 'A முதல் எழுத்தாகும்.', ['A','B','C','D'], ['A','B','C','D']),
            q('multiple_choice', 'Which letter comes after B?', 'B எழுத்திற்குப் பிறகு வரும் எழுத்து எது?', 'C', 'C', 'C comes after B.', 'B க்குப் பிறகு C வருகிறது.', ['A','C','D','E'], ['A','C','D','E']),
            q('multiple_choice', 'Which of these is the letter M?', 'இவற்றில் M என்ற எழுத்து எது?', 'M', 'M', 'M is the correct letter.', 'M சரியான எழுத்தாகும்.', ['W','M','N','V'], ['W','M','N','V']),
            q('short_answer', 'Write the capital letter a.', 'a என்ற சிறிய எழுத்தின் பெரிய எழுத்தை எழுதுக.', 'A', 'A', 'The capital form is A.', 'பெரிய எழுத்து A ஆகும்.'),
            q('multiple_choice', 'Which letter comes before D?', 'D எழுத்திற்கு முன் வரும் எழுத்து எது?', 'C', 'C', 'C comes before D.', 'D க்கு முன் C வருகிறது.', ['B','C','E','F'], ['B','C','E','F'])
        ],
        Intermediate: [
            q('multiple_choice', 'Which letter comes after M?', 'M எழுத்திற்குப் பிறகு வரும் எழுத்து எது?', 'N', 'N', 'N comes after M.', 'M க்குப் பிறகு N வருகிறது.', ['L','N','O','P'], ['L','N','O','P']),
            q('short_answer', 'Write the lowercase form of G.', 'G என்ற பெரிய எழுத்தின் சிறிய எழுத்து வடிவத்தை எழுதுக.', 'g', 'g', 'The lowercase form is g.', 'சிறிய எழுத்து g ஆகும்.'),
            q('multiple_choice', 'Which pair shows the same letter in uppercase and lowercase?', 'ஒரே எழுத்தின் பெரிய மற்றும் சிறிய வடிவங்களைக் காட்டும் இணை எது?', 'R and r', 'R மற்றும் r', 'R and r are the same letter.', 'R மற்றும் r ஒரே எழுத்தின் வடிவங்கள்.', ['R and r','R and b','P and q','M and n'], ['R மற்றும் r','R மற்றும் b','P மற்றும் q','M மற்றும் n']),
            q('short_answer', 'Write the next three letters: H, I, __, __, __.', 'அடுத்த மூன்று எழுத்துகளை எழுதுக: H, I, __, __, __.', 'J, K, L', 'J, K, L', 'The next letters are J, K, L.', 'அடுத்த எழுத்துகள் J, K, L.'),
            q('multiple_choice', 'Which letter is between P and R?', 'P மற்றும் R இடையில் வரும் எழுத்து எது?', 'Q', 'Q', 'Q comes between P and R.', 'P மற்றும் R இடையில் Q வருகிறது.', ['O','Q','S','T'], ['O','Q','S','T'])
        ],
        Advanced: [
            q('short_answer', 'Write the letters that come after V.', 'V எழுத்திற்குப் பிறகு வரும் எழுத்துகளை எழுதுக.', 'W, X, Y, Z', 'W, X, Y, Z', 'W, X, Y and Z follow V.', 'V க்குப் பிறகு W, X, Y, Z வருகின்றன.'),
            q('multiple_choice', 'Which letter is the 15th letter of the alphabet?', 'ஆங்கில அகரவரிசையின் 15வது எழுத்து எது?', 'O', 'O', 'O is the 15th letter.', 'O என்பது 15வது எழுத்து.', ['M','N','O','P'], ['M','N','O','P']),
            q('short_answer', 'Write the uppercase form of q.', 'q என்ற சிறிய எழுத்தின் பெரிய எழுத்தை எழுதுக.', 'Q', 'Q', 'The uppercase form is Q.', 'பெரிய எழுத்து Q ஆகும்.'),
            q('multiple_choice', 'Which letter comes three places after D?', 'D எழுத்திலிருந்து மூன்று இடங்களுக்குப் பிறகு வரும் எழுத்து எது?', 'G', 'G', 'E, F, G follow D.', 'D க்குப் பிறகு E, F, G வருகின்றன.', ['F','G','H','I'], ['F','G','H','I']),
            q('short_answer', 'Write the alphabet backwards from E to A.', 'E முதல் A வரை எழுத்துகளைப் பின்னோக்கி எழுதுக.', 'E, D, C, B, A', 'E, D, C, B, A', 'The reverse order is E, D, C, B, A.', 'பின்னோக்கிய வரிசை E, D, C, B, A.')
        ]
    },

    // 2. WORD READING
    LIT_WORD: {
        Beginner: [
            q('multiple_choice', 'Which word names an animal?', 'விலங்கைக் குறிக்கும் சொல் எது?', 'Cat', 'பூனை', 'Cat is an animal.', 'பூனை ஒரு விலங்கு.', ['Cat','Run','Red','Sit'], ['பூனை','ஓடு','சிவப்பு','உட்கார்']),
            q('multiple_choice', 'Which word starts with B?', 'B என்ற எழுத்தில் தொடங்கும் சொல் எது?', 'Ball', 'பந்து', 'Ball starts with B.', 'பந்து B என்ற எழுத்தில் தொடங்குகிறது.', ['Apple','Ball','Cat','Dog'], ['ஆப்பிள்','பந்து','பூனை','நாய்']),
            q('short_answer', 'Read and write this word: SUN.', 'இந்தச் சொல்லைப் படித்து எழுதுக: SUN.', 'SUN', 'SUN', 'The word is SUN.', 'சொல் SUN ஆகும்.'),
            q('multiple_choice', 'Which word means the opposite of hot?', 'சூடு என்பதற்கு எதிர்ச்சொல் எது?', 'Cold', 'குளிர்', 'Cold is the opposite of hot.', 'குளிர் என்பது சூட்டின் எதிர்ச்சொல்.', ['Hot','Cold','Big','Tall'], ['சூடு','குளிர்','பெரியது','உயரம்']),
            q('short_answer', 'Complete the word: C _ T.', 'சொல்லை நிறைவு செய்க: C _ T.', 'CAT', 'CAT', 'The missing letter is A.', 'விடுபட்ட எழுத்து A.')
        ],
        Intermediate: [
            q('multiple_choice', 'Choose the correctly spelled word.', 'சரியாக எழுதப்பட்ட சொல்லைத் தேர்ந்தெடுக்கவும்.', 'School', 'School', 'School is the correct spelling.', 'School சரியான எழுத்துக்கூட்டல்.', ['Skool','School','Scool','Shcool'], ['Skool','School','Scool','Shcool']),
            q('short_answer', 'Write the plural of book.', 'Book என்ற சொல்லின் பன்மையை எழுதுக.', 'Books', 'Books', 'Add s to make the plural.', 'பன்மை வடிவத்திற்கு s சேர்க்க வேண்டும்.'),
            q('multiple_choice', 'Which word is a naming word?', 'பெயர்ச்சொல் எது?', 'Teacher', 'ஆசிரியர்', 'Teacher names a person.', 'Teacher ஒரு நபரைக் குறிக்கிறது.', ['Run','Teacher','Quickly','Blue'], ['ஓடு','ஆசிரியர்','விரைவாக','நீலம்']),
            q('short_answer', 'Complete the sentence: The sun is _____.', 'வாக்கியத்தை நிறைவு செய்க: சூரியன் _____.', 'Hot', 'சூடானது', 'The sun is hot.', 'சூரியன் சூடாக இருக்கும்.'),
            q('multiple_choice', 'Choose the opposite of happy.', 'மகிழ்ச்சி என்பதன் எதிர்ச்சொல்லைத் தேர்ந்தெடுக்கவும்.', 'Sad', 'சோகம்', 'Sad is the opposite of happy.', 'சோகம் என்பது மகிழ்ச்சியின் எதிர்ச்சொல்.', ['Glad','Sad','Smile','Kind'], ['மகிழ்ச்சி','சோகம்','புன்னகை','அன்பு'])
        ],
        Advanced: [
            q('short_answer', 'Write a sentence using the word beautiful.', 'Beautiful என்ற சொல்லைப் பயன்படுத்தி ஒரு வாக்கியம் எழுதுக.', 'The flower is beautiful.', 'மலர் அழகாக உள்ளது.', 'This sentence uses beautiful correctly.', 'இந்த வாக்கியத்தில் beautiful சரியாகப் பயன்படுத்தப்பட்டுள்ளது.'),
            q('multiple_choice', 'Choose the synonym of quick.', 'Quick என்பதற்கான ஒத்த சொல்லைத் தேர்ந்தெடுக்கவும்.', 'Fast', 'வேகமான', 'Fast means quick.', 'Fast என்பது quick என்பதைக் குறிக்கும்.', ['Slow','Fast','Weak','Late'], ['மெதுவான','வேகமான','பலவீனமான','தாமதமான']),
            q('short_answer', 'Write the past tense of play.', 'Play என்ற சொல்லின் இறந்தகால வடிவத்தை எழுதுக.', 'Played', 'Played', 'The past tense is played.', 'இறந்தகால வடிவம் played.'),
            q('multiple_choice', 'Which sentence is grammatically correct?', 'இலக்கணப்படி சரியான வாக்கியம் எது?', 'She goes to school.', 'She goes to school.', 'She goes is correct.', 'She goes என்பது சரியானது.', ['She go to school.','She goes to school.','She going school.','She gone school.'], ['She go to school.','She goes to school.','She going school.','She gone school.']),
            q('short_answer', 'Write the opposite of difficult.', 'Difficult என்பதன் எதிர்ச்சொல்லை எழுதுக.', 'Easy', 'எளிது', 'Easy is the opposite of difficult.', 'Easy என்பது difficult என்பதன் எதிர்ச்சொல்.')
        ]
    },

    // 3. READING FLUENCY
    LIT_FLUENCY: {
        Beginner: [
            q('short_answer', 'Read aloud: I am a boy.', 'சத்தமாகப் படிக்கவும்: I am a boy.', 'I am a boy.', 'I am a boy.', 'Read each word clearly.', 'ஒவ்வொரு சொல்லையும் தெளிவாகப் படிக்கவும்.'),
            q('short_answer', 'Read aloud: This is my bag.', 'சத்தமாகப் படிக்கவும்: This is my bag.', 'This is my bag.', 'This is my bag.', 'Read the sentence clearly.', 'வாக்கியத்தைத் தெளிவாகப் படிக்கவும்.'),
            q('short_answer', 'Read aloud: The sun is hot.', 'சத்தமாகப் படிக்கவும்: The sun is hot.', 'The sun is hot.', 'The sun is hot.', 'Read all words correctly.', 'அனைத்து சொற்களையும் சரியாகப் படிக்கவும்.'),
            q('short_answer', 'Read aloud: I like milk.', 'சத்தமாகப் படிக்கவும்: I like milk.', 'I like milk.', 'I like milk.', 'Read without skipping words.', 'சொற்களைத் தவிர்க்காமல் படிக்கவும்.'),
            q('short_answer', 'Read aloud: We play every day.', 'சத்தமாகப் படிக்கவும்: We play every day.', 'We play every day.', 'We play every day.', 'Read the complete sentence.', 'முழு வாக்கியத்தையும் படிக்கவும்.')
        ],
        Intermediate: [
            q('short_answer', 'Read aloud: The little bird sings in the morning.', 'சத்தமாகப் படிக்கவும்: The little bird sings in the morning.', 'The little bird sings in the morning.', 'The little bird sings in the morning.', 'Read smoothly with proper pauses.', 'சரியான இடைவெளியுடன் சரளமாகப் படிக்கவும்.'),
            q('short_answer', 'Read aloud: My mother cooks delicious food.', 'சத்தமாகப் படிக்கவும்: My mother cooks delicious food.', 'My mother cooks delicious food.', 'My mother cooks delicious food.', 'Pronounce every word clearly.', 'ஒவ்வொரு சொல்லையும் தெளிவாக உச்சரிக்கவும்.'),
            q('short_answer', 'Read aloud: Children should drink clean water.', 'சத்தமாகப் படிக்கவும்: Children should drink clean water.', 'Children should drink clean water.', 'Children should drink clean water.', 'Maintain a steady reading speed.', 'சீரான வேகத்தில் படிக்கவும்.'),
            q('short_answer', 'Read aloud: The farmer works in the field.', 'சத்தமாகப் படிக்கவும்: The farmer works in the field.', 'The farmer works in the field.', 'The farmer works in the field.', 'Read without long pauses.', 'நீண்ட இடைவெளியின்றிப் படிக்கவும்.'),
            q('short_answer', 'Read aloud: We should keep our surroundings clean.', 'சத்தமாகப் படிக்கவும்: We should keep our surroundings clean.', 'We should keep our surroundings clean.', 'We should keep our surroundings clean.', 'Read with clear pronunciation.', 'தெளிவான உச்சரிப்புடன் படிக்கவும்.')
        ],
        Advanced: [
            q('short_answer', 'Read aloud: Education helps children build a better future.', 'சத்தமாகப் படிக்கவும்: Education helps children build a better future.', 'Education helps children build a better future.', 'Education helps children build a better future.', 'Read fluently with correct pauses.', 'சரியான இடைவெளியுடன் சரளமாகப் படிக்கவும்.'),
            q('short_answer', 'Read aloud: Trees provide shade, fruits and fresh air.', 'சத்தமாகப் படிக்கவும்: Trees provide shade, fruits and fresh air.', 'Trees provide shade, fruits and fresh air.', 'Trees provide shade, fruits and fresh air.', 'Pronounce each word accurately.', 'ஒவ்வொரு சொல்லையும் சரியாக உச்சரிக்கவும்.'),
            q('short_answer', 'Read aloud: A healthy lifestyle includes exercise and nutritious food.', 'சத்தமாகப் படிக்கவும்: A healthy lifestyle includes exercise and nutritious food.', 'A healthy lifestyle includes exercise and nutritious food.', 'A healthy lifestyle includes exercise and nutritious food.', 'Read at a natural pace.', 'இயல்பான வேகத்தில் படிக்கவும்.'),
            q('short_answer', 'Read aloud: Teamwork allows people to solve problems together.', 'சத்தமாகப் படிக்கவும்: Teamwork allows people to solve problems together.', 'Teamwork allows people to solve problems together.', 'Teamwork allows people to solve problems together.', 'Read clearly and confidently.', 'தெளிவாகவும் நம்பிக்கையுடனும் படிக்கவும்.'),
            q('short_answer', 'Read aloud: Protecting nature is everyone’s responsibility.', 'சத்தமாகப் படிக்கவும்: Protecting nature is everyone’s responsibility.', 'Protecting nature is everyone’s responsibility.', 'Protecting nature is everyone’s responsibility.', 'Read the sentence smoothly.', 'வாக்கியத்தை சரளமாகப் படிக்கவும்.')
        ]
    },

    // 4. READING COMPREHENSION
    LIT_COMPREHENSION: {
        Beginner: [
            q('multiple_choice', 'Ravi has a red ball. What colour is the ball?', 'ரவி ஒரு சிவப்பு பந்து வைத்திருக்கிறான். பந்தின் நிறம் என்ன?', 'Red', 'சிவப்பு', 'The ball is red.', 'பந்து சிவப்பு நிறம்.', ['Red','Blue','Green','Yellow'], ['சிவப்பு','நீலம்','பச்சை','மஞ்சள்']),
            q('multiple_choice', 'Meena has two cats. How many cats does she have?', 'மீனாவிடம் இரண்டு பூனைகள் உள்ளன. அவளிடம் எத்தனை பூனைகள் உள்ளன?', 'Two', 'இரண்டு', 'She has two cats.', 'அவளிடம் இரண்டு பூனைகள் உள்ளன.', ['One','Two','Three','Four'], ['ஒன்று','இரண்டு','மூன்று','நான்கு']),
            q('multiple_choice', 'The sun rises in the east. Where does the sun rise?', 'சூரியன் கிழக்கில் உதயமாகிறது. சூரியன் எங்கு உதயமாகிறது?', 'East', 'கிழக்கு', 'The sun rises in the east.', 'சூரியன் கிழக்கில் உதயமாகிறது.', ['West','North','East','South'], ['மேற்கு','வடக்கு','கிழக்கு','தெற்கு']),
            q('multiple_choice', 'A dog is barking. Which animal is barking?', 'ஒரு நாய் குரைக்கிறது. எந்த விலங்கு குரைக்கிறது?', 'Dog', 'நாய்', 'The dog is barking.', 'நாய் குரைக்கிறது.', ['Cat','Cow','Dog','Goat'], ['பூனை','பசு','நாய்','ஆடு']),
            q('short_answer', 'Read: “I drink milk.” What does the person drink?', '“I drink milk.” இதைப் படிக்கவும். அந்த நபர் என்ன குடிக்கிறார்?', 'Milk', 'பால்', 'The person drinks milk.', 'அந்த நபர் பால் குடிக்கிறார்.')
        ],
        Intermediate: [
            q('multiple_choice', 'Anu walks to school every day. How does Anu go to school?', 'அனு தினமும் பள்ளிக்கு நடந்து செல்கிறாள். அவள் எப்படி பள்ளிக்குச் செல்கிறாள்?', 'By walking', 'நடந்து', 'She walks to school.', 'அவள் நடந்து பள்ளிக்குச் செல்கிறாள்.', ['By bus','By walking','By car','By train'], ['பேருந்தில்','நடந்து','காரில்','ரயிலில்']),
            q('multiple_choice', 'A farmer grows rice in his field. What does he grow?', 'ஒரு விவசாயி தனது வயலில் நெல் பயிரிடுகிறார். அவர் என்ன பயிரிடுகிறார்?', 'Rice', 'நெல்', 'The farmer grows rice.', 'விவசாயி நெல் பயிரிடுகிறார்.', ['Wheat','Rice','Cotton','Corn'], ['கோதுமை','நெல்','பருத்தி','சோளம்']),
            q('short_answer', 'Read: “The library has many books.” Where are the books?', '“The library has many books.” புத்தகங்கள் எங்கு உள்ளன?', 'In the library', 'நூலகத்தில்', 'The books are in the library.', 'புத்தகங்கள் நூலகத்தில் உள்ளன.'),
            q('multiple_choice', 'Rani waters the plants every morning. When does she water them?', 'ராணி தினமும் காலையில் செடிகளுக்கு நீர் ஊற்றுகிறாள். அவள் எப்போது நீர் ஊற்றுகிறாள்?', 'Every morning', 'தினமும் காலையில்', 'She waters them every morning.', 'அவள் தினமும் காலையில் நீர் ஊற்றுகிறாள்.', ['At night','Every morning','At noon','Once a week'], ['இரவில்','தினமும் காலையில்','நண்பகலில்','வாரத்திற்கு ஒருமுறை']),
            q('short_answer', 'Read: “The children were happy because they won the game.” Why were they happy?', '“The children were happy because they won the game.” அவர்கள் ஏன் மகிழ்ச்சியாக இருந்தனர்?', 'They won the game.', 'அவர்கள் விளையாட்டில் வெற்றி பெற்றனர்.', 'They were happy because they won.', 'அவர்கள் வெற்றி பெற்றதால் மகிழ்ச்சியாக இருந்தனர்.')
        ],
        Advanced: [
            q('short_answer', 'Read: “Water is essential for all living things.” Why is water important?', '“Water is essential for all living things.” நீர் ஏன் முக்கியமானது?', 'All living things need water.', 'அனைத்து உயிரினங்களுக்கும் நீர் தேவை.', 'Water is needed by living things.', 'உயிரினங்களுக்கு நீர் தேவை.'),
            q('multiple_choice', 'A village planted trees to reduce heat. What was the purpose of planting trees?', 'வெப்பத்தைக் குறைக்க ஒரு கிராமம் மரங்களை நட்டது. மரங்களை நட்டதன் நோக்கம் என்ன?', 'To reduce heat', 'வெப்பத்தைக் குறைக்க', 'The trees were planted to reduce heat.', 'வெப்பத்தைக் குறைக்க மரங்கள் நடப்பட்டன.', ['To make noise','To reduce heat','To block roads','To waste water'], ['சத்தம் எழுப்ப','வெப்பத்தைக் குறைக்க','சாலைகளைத் தடுக்க','நீரை வீணாக்க']),
            q('short_answer', 'Read: “Muthu saved money every week to buy a bicycle.” What was Muthu saving money for?', '“முத்து மிதிவண்டி வாங்க ஒவ்வொரு வாரமும் பணம் சேமித்தான்.” முத்து எதற்காகப் பணம் சேமித்தான்?', 'To buy a bicycle', 'மிதிவண்டி வாங்க', 'He wanted to buy a bicycle.', 'அவன் மிதிவண்டி வாங்க விரும்பினான்.'),
            q('multiple_choice', 'A girl shared her lunch with a classmate who forgot theirs. Which quality did she show?', 'தனது உணவை மறந்த வகுப்புத் தோழியுடன் ஒரு சிறுமி உணவைப் பகிர்ந்தாள். அவள் எந்தப் பண்பைக் காட்டினாள்?', 'Kindness', 'அன்பு', 'Sharing shows kindness.', 'பகிர்தல் அன்பைக் காட்டுகிறது.', ['Anger','Kindness','Carelessness','Fear'], ['கோபம்','அன்பு','கவனக்குறைவு','பயம்']),
            q('short_answer', 'Read: “Although it was raining, the players continued the match.” What happened despite the rain?', '“மழை பெய்தாலும் வீரர்கள் போட்டியைத் தொடர்ந்தனர்.” மழை பெய்தபோதும் என்ன நடந்தது?', 'The players continued the match.', 'வீரர்கள் போட்டியைத் தொடர்ந்தனர்.', 'They continued playing.', 'அவர்கள் விளையாடுவதைத் தொடர்ந்தனர்.')
        ]
    },
        // 5. NUMBER RECOGNITION
    NUM_RECOGNITION: {
        Beginner: [
            q('multiple_choice', 'Which number is five?', 'ஐந்து என்ற எண்ணைத் தேர்ந்தெடுக்கவும்.', '5', '5', '5 represents five.', '5 என்பது ஐந்தைக் குறிக்கிறது.', ['3','5','7','9'], ['3','5','7','9']),
            q('short_answer', 'Write the number name of 2.', '2 என்ற எண்ணின் பெயரை எழுதுக.', 'Two', 'இரண்டு', '2 is called two.', '2 என்பது இரண்டு.'),
            q('multiple_choice', 'Which number comes after 6?', '6 க்குப் பிறகு வரும் எண் எது?', '7', '7', '7 comes after 6.', '6 க்குப் பிறகு 7 வருகிறது.', ['5','6','7','8'], ['5','6','7','8']),
            q('short_answer', 'Count and write: 1, 2, 3, __.', 'எண்ணி எழுதுக: 1, 2, 3, __.', '4', '4', 'The next number is 4.', 'அடுத்த எண் 4.'),
            q('multiple_choice', 'Which is the smallest number?', 'மிகச் சிறிய எண் எது?', '2', '2', '2 is the smallest.', '2 மிகச் சிறிய எண்.', ['2','5','8','9'], ['2','5','8','9'])
        ],
        Intermediate: [
            q('short_answer', 'Write the number name of 15.', '15 என்ற எண்ணின் பெயரை எழுதுக.', 'Fifteen', 'பதினைந்து', '15 is fifteen.', '15 என்பது பதினைந்து.'),
            q('multiple_choice', 'What is the place value of 4 in  forty-two (42)?', 'நாற்பத்திரண்டு (42) என்ற எண்ணில் 4 இன் இடமதிப்பு என்ன?', '40', '40', '4 is in the tens place.', '4 பத்துகள் இடத்தில் உள்ளது.', ['4','2','40','400'], ['4','2','40','400']),
            q('short_answer', 'Write the number that comes between 28 and 30.', '28 மற்றும் 30 இடையில் வரும் எண்ணை எழுதுக.', '29', '29', '29 comes between 28 and 30.', '28 மற்றும் 30 இடையில் 29 வருகிறது.'),
            q('multiple_choice', 'How many tens are there in 70?', '70 இல் எத்தனை பத்துகள் உள்ளன?', '7', '7', '70 contains seven tens.', '70 இல் ஏழு பத்துகள் உள்ளன.', ['5','6','7','8'], ['5','6','7','8']),
            q('short_answer', 'Write 56 in words.', '56 என்ற எண்ணை எழுத்துகளில் எழுதுக.', 'Fifty-six', 'ஐம்பத்தாறு', '56 is fifty-six.', '56 என்பது ஐம்பத்தாறு.')
        ],
        Advanced: [
            q('short_answer', 'Write the number name of 345.', '345 என்ற எண்ணின் பெயரை எழுதுக.', 'Three hundred and forty-five', 'முந்நூற்று நாற்பத்தைந்து', '345 is three hundred and forty-five.', '345 என்பது முந்நூற்று நாற்பத்தைந்து.'),
            q('multiple_choice', 'What is the place value of 6 in 468?', '468 என்ற எண்ணில் 6 இன் இடமதிப்பு என்ன?', '60', '60', '6 is in the tens place.', '6 பத்துகள் இடத்தில் உள்ளது.', ['6','60','600','6000'], ['6','60','600','6000']),
            q('short_answer', 'Write the expanded form of 527.', '527 என்ற எண்ணின் விரிவாக்க வடிவத்தை எழுதுக.', '500 + 20 + 7', '500 + 20 + 7', '527 = 500 + 20 + 7.', '527 = 500 + 20 + 7.'),
            q('multiple_choice', 'Which number has 8 hundreds, 3 tens and 2 ones?', '8 நூறுகள், 3 பத்துகள், 2 ஒன்றுகள் கொண்ட எண் எது?', '832', '832', '800 + 30 + 2 = 832.', '800 + 30 + 2 = 832.', ['823','832','382','238'], ['823','832','382','238']),
            q('short_answer', 'Write the smallest three-digit number.', 'மிகச் சிறிய மூன்று இலக்க எண்ணை எழுதுக.', '100', '100', '100 is the smallest three-digit number.', '100 மிகச் சிறிய மூன்று இலக்க எண்.')
        ]
    },

    // 6. NUMBER COMPARISON
    NUM_COMPARISON: {
        Beginner: [
            q('multiple_choice', 'Which is greater: 5 or 3?', '5 மற்றும் 3 இவற்றில் பெரிய எது?', '5', '5', '5 is greater than 3.', '5 என்பது 3 ஐ விடப் பெரியது.', ['5','3'], ['5','3']),
            q('multiple_choice', 'Which is smaller: 2 or 7?', '2 மற்றும் 7 இவற்றில் சிறியது எது?', '2', '2', '2 is smaller than 7.', '2 என்பது 7 ஐ விடச் சிறியது.', ['2','7'], ['2','7']),
            q('short_answer', 'Fill in the correct symbol: 4 __ 6.', 'சரியான குறியீட்டை நிரப்புக: 4 __ 6.', '<', '<', '4 is less than 6.', '4 என்பது 6 ஐ விடச் சிறியது.'),
            q('multiple_choice', 'Are 8 and 8 equal?', '8 மற்றும் 8 சமமா?', 'Yes', 'ஆம்', 'Both numbers are equal.', 'இரண்டு எண்களும் சமம்.', ['Yes','No'], ['ஆம்','இல்லை']),
            q('short_answer', 'Fill in the correct symbol: 9 __ 3.', 'சரியான குறியீட்டை நிரப்புக: 9 __ 3.', '>', '>', '9 is greater than 3.', '9 என்பது 3 ஐ விடப் பெரியது.')
        ],
        Intermediate: [
            q('multiple_choice', 'Which is greater: 45 or 54?', '45 மற்றும் 54 இவற்றில் பெரிய எது?', '54', '54', '54 is greater than 45.', '54 என்பது 45 ஐ விடப் பெரியது.', ['45','54'], ['45','54']),
            q('short_answer', 'Fill in the symbol: 120 __ 102.', 'குறியீட்டை நிரப்புக: 120 __ 102.', '>', '>', '120 is greater than 102.', '120 என்பது 102 ஐ விடப் பெரியது.'),
            q('multiple_choice', 'Which is the smallest: 36, 63, 26, 52?', '36, 63, 26, 52 இவற்றில் மிகச் சிறியது எது?', '26', '26', '26 is the smallest number.', '26 மிகச் சிறிய எண்.', ['36','63','26','52'], ['36','63','26','52']),
            q('short_answer', 'Arrange in ascending order: 18, 12, 25.', 'ஏறுவரிசையில் எழுதுக: 18, 12, 25.', '12, 18, 25', '12, 18, 25', 'Ascending order starts with the smallest number.', 'ஏறுவரிசை சிறிய எண்ணில் தொடங்கும்.'),
            q('multiple_choice', 'Which number is between 299 and 301?', '299 மற்றும் 301 இடையில் வரும் எண் எது?', '300', '300', '300 comes between 299 and 301.', '299 மற்றும் 301 இடையில் 300 வருகிறது.', ['298','300','302','310'], ['298','300','302','310'])
        ],
        Advanced: [
            q('short_answer', 'Arrange in descending order: 456, 654, 546.', 'இறங்குவரிசையில் எழுதுக: 456, 654, 546.', '654, 546, 456', '654, 546, 456', 'Descending order starts with the largest number.', 'இறங்குவரிசை பெரிய எண்ணில் தொடங்கும்.'),
            q('multiple_choice', 'Which is the greatest number: 1,205, 1,250, 1,025, 1,052?', '1,205, 1,250, 1,025, 1,052 இவற்றில் மிகப் பெரிய எது?', '1,250', '1,250', '1,250 is the greatest.', '1,250 மிகப் பெரிய எண்.', ['1,205','1,250','1,025','1,052'], ['1,205','1,250','1,025','1,052']),
            q('short_answer', 'Fill in the symbol: 3,450 __ 3,405.', 'குறியீட்டை நிரப்புக: 3,450 __ 3,405.', '>', '>', '3,450 is greater than 3,405.', '3,450 என்பது 3,405 ஐ விடப் பெரியது.'),
            q('multiple_choice', 'Which number is closest to 500?', '500 க்கு மிக அருகில் உள்ள எண் எது?', '498', '498', '498 is only 2 away from 500.', '498 என்பது 500 இலிருந்து 2 மட்டுமே வித்தியாசம்.', ['450','498','520','550'], ['450','498','520','550']),
            q('short_answer', 'Arrange in ascending order: 1,025, 1,250, 1,052.', 'ஏறுவரிசையில் எழுதுக: 1,025, 1,250, 1,052.', '1,025, 1,052, 1,250', '1,025, 1,052, 1,250', 'Compare the hundreds, tens and ones.', 'நூறுகள், பத்துகள் மற்றும் ஒன்றுகளை ஒப்பிடுக.')
        ]
    },

    // 7. ADDITION
    NUM_ADDITION: {
        Beginner: [
            q('short_answer', 'What is 2 + 3?', '2 + 3 எவ்வளவு?', '5', '5', '2 + 3 = 5.', '2 + 3 = 5.'),
            q('multiple_choice', 'What is 4 + 1?', '4 + 1 எவ்வளவு?', '5', '5', '4 + 1 = 5.', '4 + 1 = 5.', ['4','5','6','7'], ['4','5','6','7']),
            q('short_answer', 'Add: 5 + 5.', 'கூட்டுக: 5 + 5.', '10', '10', '5 + 5 = 10.', '5 + 5 = 10.'),
            q('multiple_choice', 'There are 3 apples and 2 oranges. How many fruits are there?', '3 ஆப்பிள்களும் 2 ஆரஞ்சுப் பழங்களும் உள்ளன. மொத்தம் எத்தனை பழங்கள்?', '5', '5', '3 + 2 = 5 fruits.', '3 + 2 = 5 பழங்கள்.', ['3','4','5','6'], ['3','4','5','6']),
            q('short_answer', 'Complete: 6 + __ = 9.', 'நிறைவு செய்க: 6 + __ = 9.', '3', '3', '6 + 3 = 9.', '6 + 3 = 9.')
        ],
        Intermediate: [
            q('short_answer', 'Add: 24 + 15.', 'கூட்டுக: 24 + 15.', '39', '39', '24 + 15 = 39.', '24 + 15 = 39.'),
            q('multiple_choice', 'What is 36 + 27?', '36 + 27 எவ்வளவு?', '63', '63', '36 + 27 = 63.', '36 + 27 = 63.', ['53','63','73','83'], ['53','63','73','83']),
            q('short_answer', 'A shop has 45 pencils and receives 20 more. How many pencils are there now?', 'ஒரு கடையில் 45 பென்சில்கள் உள்ளன. மேலும் 20 கிடைக்கின்றன. இப்போது மொத்தம் எத்தனை பென்சில்கள்?', '65', '65', '45 + 20 = 65.', '45 + 20 = 65.'),
            q('multiple_choice', 'What is 125 + 100?', '125 + 100 எவ்வளவு?', '225', '225', '125 + 100 = 225.', '125 + 100 = 225.', ['215','220','225','235'], ['215','220','225','235']),
            q('short_answer', 'Add: 48 + 32.', 'கூட்டுக: 48 + 32.', '80', '80', '48 + 32 = 80.', '48 + 32 = 80.')
        ],
        Advanced: [
            q('short_answer', 'Add: 245 + 378.', 'கூட்டுக: 245 + 378.', '623', '623', '245 + 378 = 623.', '245 + 378 = 623.'),
            q('multiple_choice', 'What is 567 + 289?', '567 + 289 எவ்வளவு?', '856', '856', '567 + 289 = 856.', '567 + 289 = 856.', ['846','856','866','876'], ['846','856','866','876']),
            q('short_answer', 'A library has 1,250 books and buys 375 more. How many books does it have now?', 'ஒரு நூலகத்தில் 1,250 புத்தகங்கள் உள்ளன. மேலும் 375 புத்தகங்கள் வாங்கப்படுகின்றன. இப்போது மொத்தம் எத்தனை புத்தகங்கள்?', '1,625', '1,625', '1,250 + 375 = 1,625.', '1,250 + 375 = 1,625.'),
            q('multiple_choice', 'What is 2,345 + 1,120?', '2,345 + 1,120 எவ்வளவு?', '3,465', '3,465', '2,345 + 1,120 = 3,465.', '2,345 + 1,120 = 3,465.', ['3,365','3,465','3,565','3,645'], ['3,365','3,465','3,565','3,645']),
            q('short_answer', 'Add: 999 + 876.', 'கூட்டுக: 999 + 876.', '1,875', '1,875', '999 + 876 = 1,875.', '999 + 876 = 1,875.')
        ]
    },

    // 8. SUBTRACTION
    NUM_SUBTRACTION: {
        Beginner: [
            q('short_answer', 'What is 5 - 2?', '5 - 2 எவ்வளவு?', '3', '3', '5 - 2 = 3.', '5 - 2 = 3.'),
            q('multiple_choice', 'What is 8 - 3?', '8 - 3 எவ்வளவு?', '5', '5', '8 - 3 = 5.', '8 - 3 = 5.', ['4','5','6','7'], ['4','5','6','7']),
            q('short_answer', 'Subtract: 10 - 4.', 'கழிக்கவும்: 10 - 4.', '6', '6', '10 - 4 = 6.', '10 - 4 = 6.'),
            q('multiple_choice', 'There are 6 birds. 2 fly away. How many remain?', '6 பறவைகள் உள்ளன. 2 பறந்து செல்கின்றன. எத்தனை மீதம்?', '4', '4', '6 - 2 = 4.', '6 - 2 = 4.', ['2','3','4','5'], ['2','3','4','5']),
            q('short_answer', 'Complete: 9 - __ = 5.', 'நிறைவு செய்க: 9 - __ = 5.', '4', '4', '9 - 4 = 5.', '9 - 4 = 5.')
        ],
        Intermediate: [
            q('short_answer', 'Subtract: 45 - 20.', 'கழிக்கவும்: 45 - 20.', '25', '25', '45 - 20 = 25.', '45 - 20 = 25.'),
            q('multiple_choice', 'What is 72 - 38?', '72 - 38 எவ்வளவு?', '34', '34', '72 - 38 = 34.', '72 - 38 = 34.', ['24','34','44','54'], ['24','34','44','54']),
            q('short_answer', 'A basket has 65 mangoes. 23 are sold. How many remain?', 'ஒரு கூடையில் 65 மாம்பழங்கள் உள்ளன. 23 விற்கப்பட்டன. எத்தனை மீதம்?', '42', '42', '65 - 23 = 42.', '65 - 23 = 42.'),
            q('multiple_choice', 'What is 150 - 75?', '150 - 75 எவ்வளவு?', '75', '75', '150 - 75 = 75.', '150 - 75 = 75.', ['65','70','75','85'], ['65','70','75','85']),
            q('short_answer', 'Subtract: 100 - 46.', 'கழிக்கவும்: 100 - 46.', '54', '54', '100 - 46 = 54.', '100 - 46 = 54.')
        ],
        Advanced: [
            q('short_answer', 'Subtract: 456 - 238.', 'கழிக்கவும்: 456 - 238.', '218', '218', '456 - 238 = 218.', '456 - 238 = 218.'),
            q('multiple_choice', 'What is 800 - 365?', '800 - 365 எவ்வளவு?', '435', '435', '800 - 365 = 435.', '800 - 365 = 435.', ['425','435','445','465'], ['425','435','445','465']),
            q('short_answer', 'Subtract: 1,000 - 476.', 'கழிக்கவும்: 1,000 - 476.', '524', '524', '1,000 - 476 = 524.', '1,000 - 476 = 524.'),
            q('short_answer', 'A farmer had 1,250 mangoes. He sold 785. How many mangoes are left?', 'ஒரு விவசாயியிடம் 1,250 மாம்பழங்கள் இருந்தன. அவர் 785 மாம்பழங்களை விற்றார். எத்தனை மாம்பழங்கள் மீதமுள்ளன?', '465', '465', '1,250 - 785 = 465 mangoes.', '1,250 - 785 = 465 மாம்பழங்கள்.'),
            q('multiple_choice', 'What is 900 - 450?', '900 - 450 எவ்வளவு?', '450', '450', '900 - 450 = 450.', '900 - 450 = 450.', ['350','400','450','500'], ['350','400','450','500'])
        ]
    }
};

// Get metric IDs from the database.
const metricMap = db.prepare(`
    SELECT id, code
    FROM metrics
    WHERE code IN (
        'LIT_LETTER',
        'LIT_WORD',
        'LIT_FLUENCY',
        'LIT_COMPREHENSION',
        'NUM_RECOGNITION',
        'NUM_COMPARISON',
        'NUM_ADDITION',
        'NUM_SUBTRACTION'
    )
`).all();

const metricIds = {};

for (const metric of metricMap) {
    metricIds[metric.code] = metric.id;
}

// Insert questions without creating duplicates.
const insertQuestion = db.prepare(`
    INSERT INTO foundational_questions (
        metric_id,
        difficulty,
        question_type,
        question_en,
        question_ta,
        instructions_en,
        instructions_ta,
        options_en,
        options_ta,
        correct_answer_en,
        correct_answer_ta,
        explanation_en,
        explanation_ta,
        marks
    )
    SELECT
        @metric_id,
        @difficulty,
        @question_type,
        @question_en,
        @question_ta,
        @instructions_en,
        @instructions_ta,
        @options_en,
        @options_ta,
        @correct_answer_en,
        @correct_answer_ta,
        @explanation_en,
        @explanation_ta,
        1
    WHERE NOT EXISTS (
        SELECT 1
        FROM foundational_questions
        WHERE metric_id = @metric_id
          AND difficulty = @difficulty
          AND question_en = @question_en
    )
`);

const seedTransaction = db.transaction(() => {
    let inserted = 0;
    let skipped = 0;

    for (const [code, difficultyGroups] of Object.entries(questionBank)) {
        const metricId = metricIds[code];

        if (!metricId) {
            throw new Error(`Metric not found in database: ${code}`);
        }

        for (const [difficulty, questions] of Object.entries(difficultyGroups)) {
            for (const question of questions) {
                const result = insertQuestion.run({
                    metric_id: metricId,
                    difficulty,
                    question_type: question.type,
                    question_en: question.en,
                    question_ta: question.ta,
                    instructions_en: question.instructionsEn,
                    instructions_ta: question.instructionsTa,
                    options_en: question.optionsEn
                        ? JSON.stringify(question.optionsEn)
                        : null,
                    options_ta: question.optionsTa
                        ? JSON.stringify(question.optionsTa)
                        : null,
                    correct_answer_en: question.answerEn,
                    correct_answer_ta: question.answerTa,
                    explanation_en: question.explanationEn,
                    explanation_ta: question.explanationTa
                });

                if (result.changes > 0) {
                    inserted++;
                } else {
                    skipped++;
                }
            }
        }
    }

    return { inserted, skipped };
});

try {
    const result = seedTransaction();

    console.log('------------------------------------');
    console.log('Foundational question seeding done!');
    console.log(`New questions inserted: ${result.inserted}`);
    console.log(`Existing questions skipped: ${result.skipped}`);
    console.log('Expected question bank: 120 questions');
    console.log('Skills: 8');
    console.log('Difficulty levels: 3');
    console.log('Questions per skill per level: 5');
    console.log('Languages: English and Tamil');
    console.log('------------------------------------');
} catch (error) {
    console.error('Error seeding foundational questions:', error.message);
} finally {
    db.close();
}

