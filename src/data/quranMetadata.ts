import { SurahMeta, Reciter, TranslationEdition, RabbanaDua } from '../types';

export const SURAH_LIST: SurahMeta[] = [
  { number: 1, name: "الفاتحة", englishName: "Al-Fatihah", englishNameTranslation: "The Opening", numberOfAyahs: 7, revelationType: "Meccan", revelationOrder: 5, description: "The essence of the Holy Quran, recited in every unit of prayer." },
  { number: 2, name: "البقرة", englishName: "Al-Baqarah", englishNameTranslation: "The Cow", numberOfAyahs: 286, revelationType: "Medinan", revelationOrder: 87, description: "The longest chapter, containing Ayat al-Kursi and foundational guidance on faith and law." },
  { number: 3, name: "آل عمران", englishName: "Ali 'Imran", englishNameTranslation: "Family of Imran", numberOfAyahs: 200, revelationType: "Medinan", revelationOrder: 89, description: "Focuses on steadfastness in faith, unity, and the stories of Maryam and Isa (Jesus)." },
  { number: 4, name: "النساء", englishName: "An-Nisa", englishNameTranslation: "The Women", numberOfAyahs: 176, revelationType: "Medinan", revelationOrder: 92, description: "Guidelines on justice, family life, orphan rights, and social equity." },
  { number: 5, name: "المائدة", englishName: "Al-Ma'idah", englishNameTranslation: "The Table Spread", numberOfAyahs: 120, revelationType: "Medinan", revelationOrder: 112, description: "Covenants, dietary laws, ethical relations, and the disciples of Isa." },
  { number: 6, name: "الأنعام", englishName: "Al-An'am", englishNameTranslation: "The Cattle", numberOfAyahs: 165, revelationType: "Meccan", revelationOrder: 55, description: "Monotheism (Tawhid), God's signs in creation, and Prophet Ibrahim's quest." },
  { number: 7, name: "الأعراف", englishName: "Al-A'raf", englishNameTranslation: "The Heights", numberOfAyahs: 206, revelationType: "Meccan", revelationOrder: 39, description: "Stories of ancient nations, Adam and Iblis, and lessons from history." },
  { number: 8, name: "الأنفال", englishName: "Al-Anfal", englishNameTranslation: "The Spoils of War", numberOfAyahs: 75, revelationType: "Medinan", revelationOrder: 88, description: "Lessons from the Battle of Badr, divine support, and ethical discipline." },
  { number: 9, name: "التوبة", englishName: "At-Tawbah", englishNameTranslation: "The Repentance", numberOfAyahs: 129, revelationType: "Medinan", revelationOrder: 113, description: "Repentance, purification of intentions, and standing firm in conviction." },
  { number: 10, name: "يونس", englishName: "Yunus", englishNameTranslation: "Jonah", numberOfAyahs: 109, revelationType: "Meccan", revelationOrder: 51, description: "Faith in divine wisdom and the story of Prophet Yunus and his people." },
  { number: 11, name: "هود", englishName: "Hud", englishNameTranslation: "Hud", numberOfAyahs: 123, revelationType: "Meccan", revelationOrder: 52, description: "Stories of past prophets (Nuh, Hud, Salih, Lut) and perseverance under persecution." },
  { number: 12, name: "يوسف", englishName: "Yusuf", englishNameTranslation: "Joseph", numberOfAyahs: 111, revelationType: "Meccan", revelationOrder: 53, description: "The 'Best of Stories' detailing patience, trust in God, and ultimate triumph over hardship." },
  { number: 13, name: "الرعد", englishName: "Ar-Ra'd", englishNameTranslation: "The Thunder", numberOfAyahs: 43, revelationType: "Medinan", revelationOrder: 96, description: "The signs of truth in natural phenomena and inner peace through remembrance." },
  { number: 14, name: "إبراهيم", englishName: "Ibrahim", englishNameTranslation: "Abraham", numberOfAyahs: 52, revelationType: "Meccan", revelationOrder: 72, description: "Prophet Ibrahim's gratitude, prayers for his lineage, and the light of divine message." },
  { number: 15, name: "الحجر", englishName: "Al-Hijr", englishNameTranslation: "The Rocky Tract", numberOfAyahs: 99, revelationType: "Meccan", revelationOrder: 54, description: "Divine protection of the Quran and solace for the Prophet Muhammad." },
  { number: 16, name: "النحل", englishName: "An-Nahl", englishNameTranslation: "The Bee", numberOfAyahs: 128, revelationType: "Meccan", revelationOrder: 70, description: "The chapter of divine blessings, nature's harmony, and moral excellence." },
  { number: 17, name: "الإسراء", englishName: "Al-Isra", englishNameTranslation: "The Night Journey", numberOfAyahs: 111, revelationType: "Meccan", revelationOrder: 50, description: "The miraculous Night Journey, ethical commandments, and honouring parents." },
  { number: 18, name: "الكهف", englishName: "Al-Kahf", englishNameTranslation: "The Cave", numberOfAyahs: 110, revelationType: "Meccan", revelationOrder: 69, description: "Four trials of life (Faith, Wealth, Knowledge, Power) and protection from deception." },
  { number: 19, name: "مريم", englishName: "Maryam", englishNameTranslation: "Mary", numberOfAyahs: 98, revelationType: "Meccan", revelationOrder: 44, description: "Compassion, miraculous births of Yahya and Isa, and devotion of Maryam." },
  { number: 20, name: "طه", englishName: "Ta-Ha", englishNameTranslation: "Ta-Ha", numberOfAyahs: 135, revelationType: "Meccan", revelationOrder: 45, description: "Prophet Musa's calling, dialogue with Pharaoh, and reassurance for the heart." },
  { number: 21, name: "الأنبياء", englishName: "Al-Anbiya", englishNameTranslation: "The Prophets", numberOfAyahs: 112, revelationType: "Meccan", revelationOrder: 73, description: "The unbroken chain of Prophets and their passionate supplications in distress." },
  { number: 22, name: "الحج", englishName: "Al-Hajj", englishNameTranslation: "The Pilgrimage", numberOfAyahs: 78, revelationType: "Medinan", revelationOrder: 103, description: "Spiritual rites of Hajj, global brotherhood, and submission to the Almighty." },
  { number: 23, name: "المؤمنون", englishName: "Al-Mu'minun", englishNameTranslation: "The Believers", numberOfAyahs: 118, revelationType: "Meccan", revelationOrder: 74, description: "The true characteristics of successful believers and the stages of human creation." },
  { number: 24, name: "النور", englishName: "An-Nur", englishNameTranslation: "The Light", numberOfAyahs: 64, revelationType: "Medinan", revelationOrder: 102, description: "The famous 'Verse of Light' (Ayat an-Nur), modesty, and social etiquette." },
  { number: 25, name: "الفرقان", englishName: "Al-Furqan", englishNameTranslation: "The Criterion", numberOfAyahs: 77, revelationType: "Meccan", revelationOrder: 42, description: "The Quran as the criterion between truth and falsehood, and traits of the Servants of the Most Merciful." },
  { number: 26, name: "الشعراء", englishName: "Ash-Shu'ara", englishNameTranslation: "The Poets", numberOfAyahs: 227, revelationType: "Meccan", revelationOrder: 47, description: "Prophets calling their people with eloquence and the divine origin of the Quran." },
  { number: 27, name: "النمل", englishName: "An-Naml", englishNameTranslation: "The Ant", numberOfAyahs: 93, revelationType: "Meccan", revelationOrder: 48, description: "Kingdom of Prophet Sulaiman (Solomon), the Queen of Sheba (Bilqis), and gratitude." },
  { number: 28, name: "القصص", englishName: "Al-Qasas", englishNameTranslation: "The Stories", numberOfAyahs: 88, revelationType: "Meccan", revelationOrder: 49, description: "The detailed life story of Musa from infancy in the river to delivering his people." },
  { number: 29, name: "العنكبوت", englishName: "Al-'Ankabut", englishNameTranslation: "The Spider", numberOfAyahs: 69, revelationType: "Meccan", revelationOrder: 85, description: "Trials testing sincerity of faith and the fragility of trusting false deities." },
  { number: 30, name: "الروم", englishName: "Ar-Rum", englishNameTranslation: "The Romans", numberOfAyahs: 60, revelationType: "Meccan", revelationOrder: 84, description: "Prophecy of Roman victory, cosmic signs, and the innate nature (Fitrah) of mankind." },
  { number: 31, name: "لقمان", englishName: "Luqman", englishNameTranslation: "Luqman", numberOfAyahs: 34, revelationType: "Meccan", revelationOrder: 57, description: "The timeless wisdom and parenting advice of the sage Luqman to his son." },
  { number: 32, name: "السجدة", englishName: "As-Sajdah", englishNameTranslation: "The Prostration", numberOfAyahs: 30, revelationType: "Meccan", revelationOrder: 75, description: "Humble prostration before the Creator and the reality of the Resurrection." },
  { number: 33, name: "الأحزاب", englishName: "Al-Ahzab", englishNameTranslation: "The Combined Forces", numberOfAyahs: 73, revelationType: "Medinan", revelationOrder: 90, description: "The Battle of the Trench, Prophet Muhammad as the exemplary role model (Uswah Hasanah)." },
  { number: 34, name: "سبأ", englishName: "Saba", englishNameTranslation: "Sheba", numberOfAyahs: 54, revelationType: "Meccan", revelationOrder: 58, description: "King David and Solomon's gratitude versus the ungrateful civilization of Sheba." },
  { number: 35, name: "فاطر", englishName: "Fatir", englishNameTranslation: "The Originator", numberOfAyahs: 45, revelationType: "Meccan", revelationOrder: 43, description: "God as the Originator of the heavens and earth and Creator of angels." },
  { number: 36, name: "يس", englishName: "Ya-Sin", englishNameTranslation: "Ya-Sin", numberOfAyahs: 83, revelationType: "Meccan", revelationOrder: 41, description: "Regarded as the 'Heart of the Quran', focusing on resurrection, divine power, and warnings." },
  { number: 37, name: "الصافات", englishName: "As-Saffat", englishNameTranslation: "Those Ranks", numberOfAyahs: 182, revelationType: "Meccan", revelationOrder: 56, description: "Angels aligned in ranks and the ultimate sacrifice of Prophet Ibrahim and Ismail." },
  { number: 38, name: "ص", englishName: "Sad", englishNameTranslation: "Sad", numberOfAyahs: 88, revelationType: "Meccan", revelationOrder: 38, description: "Prophet Ayyub's (Job) patience during illness and David's repentance." },
  { number: 39, name: "الزمر", englishName: "Az-Zumar", englishNameTranslation: "The Groups", numberOfAyahs: 75, revelationType: "Meccan", revelationOrder: 59, description: "Sincerity in worship and the famous verse of boundless divine mercy (39:53)." },
  { number: 40, name: "غافر", englishName: "Ghafir", englishNameTranslation: "The Forgiver", numberOfAyahs: 85, revelationType: "Meccan", revelationOrder: 60, description: "God's forgiveness of sins and the Believer from the household of Pharaoh." },
  { number: 41, name: "فصلت", englishName: "Fussilat", englishNameTranslation: "Explained in Detail", numberOfAyahs: 54, revelationType: "Meccan", revelationOrder: 61, description: "Cosmic creation, human consciousness, and responding to hostility with kindness." },
  { number: 42, name: "الشورى", englishName: "Ash-Shura", englishNameTranslation: "The Consultation", numberOfAyahs: 53, revelationType: "Meccan", revelationOrder: 62, description: "Mutual consultation (Shura) in community affairs and divine unity." },
  { number: 43, name: "الزخرف", englishName: "Az-Zukhruf", englishNameTranslation: "The Gold Adornment", numberOfAyahs: 89, revelationType: "Meccan", revelationOrder: 63, description: "The superficiality of worldly wealth compared to eternal blessings." },
  { number: 44, name: "الدخان", englishName: "Ad-Dukhan", englishNameTranslation: "The Smoke", numberOfAyahs: 59, revelationType: "Meccan", revelationOrder: 64, description: "The Night of Destiny (Laylat al-Qadr) and the downfall of arrogant oppressors." },
  { number: 45, name: "الجاثية", englishName: "Al-Jathiyah", englishNameTranslation: "The Kneeling", numberOfAyahs: 37, revelationType: "Meccan", revelationOrder: 65, description: "Signs in nature and every nation kneeling on the Day of Judgment." },
  { number: 46, name: "الأحقاف", englishName: "Al-Ahqaf", englishNameTranslation: "The Curved Sand-dunes", numberOfAyahs: 35, revelationType: "Meccan", revelationOrder: 66, description: "Honouring parents, perseverance, and the warning given to the people of 'Ad." },
  { number: 47, name: "محمد", englishName: "Muhammad", englishNameTranslation: "Muhammad", numberOfAyahs: 38, revelationType: "Medinan", revelationOrder: 95, description: "Contrasts between the righteous and those who reject the truth." },
  { number: 48, name: "الفتح", englishName: "Al-Fath", englishNameTranslation: "The Victory", numberOfAyahs: 29, revelationType: "Medinan", revelationOrder: 111, description: "The Treaty of Hudaybiyyah celebrated as a manifest victory and peaceful triumph." },
  { number: 49, name: "الحجرات", englishName: "Al-Hujurat", englishNameTranslation: "The Rooms", numberOfAyahs: 18, revelationType: "Medinan", revelationOrder: 106, description: "Foundational moral charter against backbiting, prejudice, racism, and arrogance." },
  { number: 50, name: "ق", englishName: "Qaf", englishNameTranslation: "Qaf", numberOfAyahs: 45, revelationType: "Meccan", revelationOrder: 34, description: "Creation, angels recording every spoken word, and resurrection." },
  { number: 51, name: "الذاريات", englishName: "Adh-Dhariyat", englishNameTranslation: "The Scatterers", numberOfAyahs: 60, revelationType: "Meccan", revelationOrder: 67, description: "The purpose of creation: 'I have not created jinns and men except that they may worship Me.'" },
  { number: 52, name: "الطور", englishName: "At-Tur", englishNameTranslation: "The Mount", numberOfAyahs: 49, revelationType: "Meccan", revelationOrder: 76, description: "Oaths sworn by Mount Sinai and descriptions of the gardens of bliss." },
  { number: 53, name: "النجم", englishName: "An-Najm", englishNameTranslation: "The Star", numberOfAyahs: 62, revelationType: "Meccan", revelationOrder: 23, description: "The Ascension of the Prophet Muhammad (Mi'raj) and seeing the great signs of God." },
  { number: 54, name: "القمر", englishName: "Al-Qamar", englishNameTranslation: "The Moon", numberOfAyahs: 55, revelationType: "Meccan", revelationOrder: 37, description: "The splitting of the moon and the repeated refrain: 'And We have certainly made the Quran easy for remembrance.'" },
  { number: 55, name: "الرحمن", englishName: "Ar-Rahman", englishNameTranslation: "The Beneficent", numberOfAyahs: 78, revelationType: "Medinan", revelationOrder: 97, description: "The beauty of creation and the famous question: 'Which of the favors of your Lord will you deny?'" },
  { number: 56, name: "الواقعة", englishName: "Al-Waqi'ah", englishNameTranslation: "The Inevitable", numberOfAyahs: 96, revelationType: "Meccan", revelationOrder: 46, description: "The three categories of souls on the Day of Judgment: foremost, companions of the right, and the left." },
  { number: 57, name: "الحديد", englishName: "Al-Hadid", englishNameTranslation: "The Iron", numberOfAyahs: 29, revelationType: "Medinan", revelationOrder: 94, description: "Iron as a source of strength, charity, and inner light for believers." },
  { number: 58, name: "المجادلة", englishName: "Al-Mujadila", englishNameTranslation: "The Pleading Woman", numberOfAyahs: 22, revelationType: "Medinan", revelationOrder: 105, description: "God answering the plea of Khaulah bint Tha'labah and social justice." },
  { number: 59, name: "الحشر", englishName: "Al-Hashr", englishNameTranslation: "The Exile", numberOfAyahs: 24, revelationType: "Medinan", revelationOrder: 101, description: "Concluding with the majestic Divine Names and Attributes of Allah (Asma al-Husna)." },
  { number: 60, name: "الممتحنة", englishName: "Al-Mumtahanah", englishNameTranslation: "She that is to be examined", numberOfAyahs: 13, revelationType: "Medinan", revelationOrder: 91, description: "Relations with non-hostile people characterized by righteousness and justice." },
  { number: 61, name: "الصف", englishName: "As-Saff", englishNameTranslation: "The Ranks", numberOfAyahs: 14, revelationType: "Medinan", revelationOrder: 109, description: "Aligning words with actions and standing united for righteousness." },
  { number: 62, name: "الجمعة", englishName: "Al-Jumu'ah", englishNameTranslation: "The Congregation, Friday", numberOfAyahs: 11, revelationType: "Medinan", revelationOrder: 110, description: "The sanctity of Friday congregational prayer and trading worldly pursuits for remembrance." },
  { number: 63, name: "المنافقون", englishName: "Al-Munafiqun", englishNameTranslation: "The Hypocrites", numberOfAyahs: 11, revelationType: "Medinan", revelationOrder: 104, description: "Exposing duplicity and urging giving in charity before death arrives." },
  { number: 64, name: "التغابن", englishName: "At-Taghabun", englishNameTranslation: "The Mutual Disillusion", numberOfAyahs: 18, revelationType: "Medinan", revelationOrder: 108, description: "The day of mutual gain and loss, balancing wealth and family with spiritual devotion." },
  { number: 65, name: "الطلاق", englishName: "At-Talaq", englishNameTranslation: "The Divorce", numberOfAyahs: 12, revelationType: "Medinan", revelationOrder: 99, description: "Compassionate conduct during separation, and 'Whoever fears Allah, He will make a way out.'" },
  { number: 66, name: "التحريم", englishName: "At-Tahrim", englishNameTranslation: "The Prohibition", numberOfAyahs: 12, revelationType: "Medinan", revelationOrder: 107, description: "Family harmony, sincere repentance (Tawbah Nasuhah), and Queen Asiyah's prayer." },
  { number: 67, name: "الملك", englishName: "Al-Mulk", englishNameTranslation: "The Sovereignty", numberOfAyahs: 30, revelationType: "Meccan", revelationOrder: 77, description: "Protector from the punishment of the grave, contemplating the flawless heavens." },
  { number: 68, name: "القلم", englishName: "Al-Qalam", englishNameTranslation: "The Pen", numberOfAyahs: 52, revelationType: "Meccan", revelationOrder: 2, description: "The sacred pen of knowledge, Prophet Muhammad's sublime character, and the garden parable." },
  { number: 69, name: "الحاقة", englishName: "Al-Haqqah", englishNameTranslation: "The Inevitable Truth", numberOfAyahs: 52, revelationType: "Meccan", revelationOrder: 78, description: "The unavoidable reality of accountability and receiving one's record of deeds." },
  { number: 70, name: "المعارج", englishName: "Al-Ma'arij", englishNameTranslation: "The Ascending Stairways", numberOfAyahs: 44, revelationType: "Meccan", revelationOrder: 79, description: "Human impatience versus spiritual discipline through prayer and charity." },
  { number: 71, name: "نوح", englishName: "Nuh", englishNameTranslation: "Noah", numberOfAyahs: 28, revelationType: "Meccan", revelationOrder: 71, description: "Prophet Nuh's centuries of tireless calling and seeking forgiveness for rain and sustenance." },
  { number: 72, name: "الجن", englishName: "Al-Jinn", englishNameTranslation: "The Jinn", numberOfAyahs: 28, revelationType: "Meccan", revelationOrder: 40, description: "A group of Jinn listening to the Quran and being captivated by its profound beauty." },
  { number: 73, name: "المزمل", englishName: "Al-Muzzammil", englishNameTranslation: "The Enshrouded One", numberOfAyahs: 20, revelationType: "Meccan", revelationOrder: 3, description: "The night prayer (Tahajjud) and reciting the Quran in measured rhythmic tone (Tartil)." },
  { number: 74, name: "المدثر", englishName: "Al-Muddaththir", englishNameTranslation: "The Cloaked One", numberOfAyahs: 56, revelationType: "Meccan", revelationOrder: 4, description: "Arising to warn, purifying one's garments, and steadfast devotion." },
  { number: 75, name: "القيامة", englishName: "Al-Qiyamah", englishNameTranslation: "The Resurrection", numberOfAyahs: 40, revelationType: "Meccan", revelationOrder: 31, description: "The self-reproaching soul (Nafs Lawwamah) and radiant faces beholding their Lord." },
  { number: 76, name: "الإنسان", englishName: "Al-Insan", englishNameTranslation: "Man / The Human", numberOfAyahs: 31, revelationType: "Medinan", revelationOrder: 98, description: "Feeding the poor, orphan, and captive purely for the love of Allah." },
  { number: 77, name: "المرسلات", englishName: "Al-Mursalat", englishNameTranslation: "The Emissaries", numberOfAyahs: 50, revelationType: "Meccan", revelationOrder: 33, description: "Winds carrying blessings and the certainty of the Day of Sorting." },
  { number: 78, name: "النبأ", englishName: "An-Naba", englishNameTranslation: "The Tidings", numberOfAyahs: 40, revelationType: "Meccan", revelationOrder: 80, description: "The great momentous news of the Hereafter and mountains as pegs." },
  { number: 79, name: "النازعات", englishName: "An-Nazi'at", englishNameTranslation: "Those who drag forth", numberOfAyahs: 46, revelationType: "Meccan", revelationOrder: 81, description: "Angels extracting souls and Musa confronting Pharaoh's tyranny." },
  { number: 80, name: "عبس", englishName: "'Abasa", englishNameTranslation: "He Frowned", numberOfAyahs: 42, revelationType: "Meccan", revelationOrder: 24, description: "Divine reminder that all sincere seekers of knowledge hold equal sacred value." },
  { number: 81, name: "التكوير", englishName: "At-Takwir", englishNameTranslation: "The Overthrowing", numberOfAyahs: 29, revelationType: "Meccan", revelationOrder: 7, description: "Cosmic unraveling and justice for every innocent soul." },
  { number: 82, name: "الانفطار", englishName: "Al-Infitar", englishNameTranslation: "The Cleaving", numberOfAyahs: 19, revelationType: "Meccan", revelationOrder: 82, description: "'O humanity! What has lured you away from your Lord, the Most Generous?'" },
  { number: 83, name: "المطففين", englishName: "Al-Mutaffifin", englishNameTranslation: "The Defrauding", numberOfAyahs: 36, revelationType: "Meccan", revelationOrder: 86, description: "Commercial integrity, honest weights and measures in marketplace transactions." },
  { number: 84, name: "الانشقاق", englishName: "Al-Inshiqaq", englishNameTranslation: "The Splitting Open", numberOfAyahs: 25, revelationType: "Meccan", revelationOrder: 83, description: "Humanity laboring toward their Lord until they meet Him." },
  { number: 85, name: "البروج", englishName: "Al-Buruj", englishNameTranslation: "The Mansions of the Stars", numberOfAyahs: 22, revelationType: "Meccan", revelationOrder: 27, description: "Constellations, martyrs of faith, and the Preserved Tablet (Lawh Mahfuz)." },
  { number: 86, name: "الطارق", englishName: "At-Tariq", englishNameTranslation: "The Morning Star", numberOfAyahs: 17, revelationType: "Meccan", revelationOrder: 36, description: "The piercing night star and every soul having a guardian angel over it." },
  { number: 87, name: "الأعلى", englishName: "Al-A'la", englishNameTranslation: "The Most High", numberOfAyahs: 19, revelationType: "Meccan", revelationOrder: 8, description: "Glorifying the Most High who created and proportioned all things." },
  { number: 88, name: "الغاشية", englishName: "Al-Ghashiyah", englishNameTranslation: "The Overwhelming Event", numberOfAyahs: 26, revelationType: "Meccan", revelationOrder: 68, description: "Reflecting on camels, the sky, mountains, and the earth." },
  { number: 89, name: "الفجر", englishName: "Al-Fajr", englishNameTranslation: "The Dawn", numberOfAyahs: 30, revelationType: "Meccan", revelationOrder: 10, description: "The tranquil, satisfied soul (Nafs Mutma'innah) returning to its Creator." },
  { number: 90, name: "البلد", englishName: "Al-Balad", englishNameTranslation: "The City", numberOfAyahs: 20, revelationType: "Meccan", revelationOrder: 35, description: "Overcoming the uphill climb through freeing captives and feeding the needy in famine." },
  { number: 91, name: "الشمس", englishName: "Ash-Shams", englishNameTranslation: "The Sun", numberOfAyahs: 15, revelationType: "Meccan", revelationOrder: 26, description: "Eleven cosmic oaths on purifying the soul: 'Successful is one who purifies it.'" },
  { number: 92, name: "الليل", englishName: "Al-Layl", englishNameTranslation: "The Night", numberOfAyahs: 21, revelationType: "Meccan", revelationOrder: 9, description: "Two paths: generosity and God-consciousness versus miserliness and self-delusion." },
  { number: 93, name: "الضحى", englishName: "Ad-Duha", englishNameTranslation: "The Morning Hours", numberOfAyahs: 11, revelationType: "Meccan", revelationOrder: 11, description: "Solace for the grieving heart: 'Your Lord has not forsaken you, nor is He displeased.'" },
  { number: 94, name: "الشرح", englishName: "Ash-Sharh", englishNameTranslation: "The Relief", numberOfAyahs: 8, revelationType: "Meccan", revelationOrder: 12, description: "'Indeed, with hardship comes ease' — uplifting the burden from the chest." },
  { number: 95, name: "التين", englishName: "At-Tin", englishNameTranslation: "The Fig", numberOfAyahs: 8, revelationType: "Meccan", revelationOrder: 28, description: "Humanity created in the finest upright mould (Ahsan Taqweem)." },
  { number: 96, name: "العلق", englishName: "Al-'Alaq", englishNameTranslation: "The Clot", numberOfAyahs: 19, revelationType: "Meccan", revelationOrder: 1, description: "The first revelation: 'Read in the name of your Lord who created!'" },
  { number: 97, name: "القدر", englishName: "Al-Qadr", englishNameTranslation: "The Power / Night of Decree", numberOfAyahs: 5, revelationType: "Meccan", revelationOrder: 25, description: "The Night of Destiny, better than a thousand months of devotion." },
  { number: 98, name: "البينة", englishName: "Al-Bayyinah", englishNameTranslation: "The Clear Proof", numberOfAyahs: 8, revelationType: "Medinan", revelationOrder: 100, description: "Pure, sincere monotheism and the best of creation (Khayr al-Bariyyah)." },
  { number: 99, name: "الزلزلة", englishName: "Az-Zalzalah", englishNameTranslation: "The Earthquake", numberOfAyahs: 8, revelationType: "Medinan", revelationOrder: 93, description: "'Whoever does an atom's weight of good shall see it, and an atom's weight of evil shall see it.'" },
  { number: 100, name: "العاديات", englishName: "Al-'Adiyat", englishNameTranslation: "The Courser", numberOfAyahs: 11, revelationType: "Meccan", revelationOrder: 14, description: "Swift galloping horses striking sparks and human ungratefulness." },
  { number: 101, name: "القارعة", englishName: "Al-Qari'ah", englishNameTranslation: "The Calamity", numberOfAyahs: 11, revelationType: "Meccan", revelationOrder: 30, description: "The striking catastrophe and scales weighing deeds on the Day of Judgment." },
  { number: 102, name: "التكاثر", englishName: "At-Takathur", englishNameTranslation: "The Rivalry in World Increase", numberOfAyahs: 8, revelationType: "Meccan", revelationOrder: 16, description: "The illusion of competitive hoarding of worldly wealth until visiting the graves." },
  { number: 103, name: "العصر", englishName: "Al-'Asr", englishNameTranslation: "The Declining Day / Time", numberOfAyahs: 3, revelationType: "Meccan", revelationOrder: 13, description: "The formula for salvation: Faith, righteous deeds, advising truth, and advising patience." },
  { number: 104, name: "الهمزة", englishName: "Al-Humazah", englishNameTranslation: "The Traducer / Slanderer", numberOfAyahs: 9, revelationType: "Meccan", revelationOrder: 32, description: "Warning against slander, mockery, and believing wealth makes one immortal." },
  { number: 105, name: "الفيل", englishName: "Al-Fil", englishNameTranslation: "The Elephant", numberOfAyahs: 5, revelationType: "Meccan", revelationOrder: 19, description: "Divine protection of the Ka'bah against the army of Abraha." },
  { number: 106, name: "قريش", englishName: "Quraysh", englishNameTranslation: "Quraysh", numberOfAyahs: 4, revelationType: "Meccan", revelationOrder: 29, description: "Gratitude for safety, winter and summer trade caravans, and protection from hunger." },
  { number: 107, name: "الماعون", englishName: "Al-Ma'un", englishNameTranslation: "The Small Kindnesses", numberOfAyahs: 7, revelationType: "Meccan", revelationOrder: 17, description: "Denouncing neglect of orphans, ostentation in prayer, and withholding basic neighbourly kindness." },
  { number: 108, name: "الكوثر", englishName: "Al-Kawthar", englishNameTranslation: "The Abundance", numberOfAyahs: 3, revelationType: "Meccan", revelationOrder: 15, description: "The celestial river of abundance gifted to Prophet Muhammad." },
  { number: 109, name: "الكافرون", englishName: "Al-Kafirun", englishNameTranslation: "The Disbelievers", numberOfAyahs: 6, revelationType: "Meccan", revelationOrder: 18, description: "Firm distinction of monotheism: 'For you is your religion, and for me is my religion.'" },
  { number: 110, name: "النصر", englishName: "An-Nasr", englishNameTranslation: "The Divine Support", numberOfAyahs: 3, revelationType: "Medinan", revelationOrder: 114, description: "Celebrating victory through humility, praise, and seeking divine forgiveness." },
  { number: 111, name: "المسد", englishName: "Al-Masad", englishNameTranslation: "The Palm Fibre", numberOfAyahs: 5, revelationType: "Meccan", revelationOrder: 6, description: "The failure of active hostility and malice against divine truth." },
  { number: 112, name: "الإخلاص", englishName: "Al-Ikhlas", englishNameTranslation: "The Sincerity / Purity", numberOfAyahs: 4, revelationType: "Meccan", revelationOrder: 22, description: "Pure declaration of Tawhid: Allah is One, Eternal, Unbegotten, and Peerless." },
  { number: 113, name: "الفلق", englishName: "Al-Falaq", englishNameTranslation: "The Daybreak", numberOfAyahs: 5, revelationType: "Meccan", revelationOrder: 20, description: "Seeking refuge from the darkness of night, hidden wickedness, and envy." },
  { number: 114, name: "الناس", englishName: "An-Nas", englishNameTranslation: "Mankind", numberOfAyahs: 6, revelationType: "Meccan", revelationOrder: 21, description: "Seeking refuge in the Lord, King, and God of Mankind from insidious whispers." }
];

export const RECITERS: Reciter[] = [
  // User Requested Reciters & World Translations
  {
    id: "ru.kuliev",
    name: "Elmir Kuliev (Russian Audio Translation)",
    arabicName: "إلمير كولييف (ترجمة صوتية بالروسية)",
    subfolder: "ru.kuliev-audio",
    type: "islamic_network",
    language: "Russian (Русский)",
    style: "Translation Audio",
    country: "Azerbaijan / Russia",
    description: "Full verse-by-verse Russian translation recited by Elmir Kuliev"
  },
  {
    id: "fr.leclerc",
    name: "Youssouf Leclerc (French Audio Translation)",
    arabicName: "يوسف لوكليرك (ترجمة صوتية بالفرنسية)",
    subfolder: "fr.leclerc",
    type: "islamic_network",
    language: "French (Français)",
    style: "Translation Audio",
    country: "France",
    description: "Verse-by-verse French translation and clear audio by Youssouf Leclerc"
  },
  {
    id: "fr.corantraduit",
    name: "Le Saint Coran traduit en français",
    arabicName: "القرآن الكريم مترجمًا بالفرنسية",
    subfolder: "fr.leclerc",
    type: "islamic_network",
    language: "French (Français)",
    style: "Translation Audio",
    country: "France",
    description: "Complete French audio translation of the Holy Quran"
  },
  {
    id: "zh.chinese",
    name: "Chinese Audio Translation (古兰经中文译音)",
    arabicName: "ترجمة معاني القرآن باللغة الصينية",
    subfolder: "zh.chinese",
    type: "islamic_network",
    language: "Chinese (中文)",
    style: "Translation Audio",
    country: "China",
    description: "Verse-by-verse Chinese Mandarin translation audio"
  },
  {
    id: "ar.khalidaljalil",
    name: "Khalid Al-Jalil",
    arabicName: "خالد الجليل",
    subfolder: "jleel",
    type: "surah",
    surahAudioServer: "https://server10.mp3quran.net/jleel/",
    language: "Arabic",
    style: "Emotional Murattal",
    country: "Saudi Arabia",
    description: "Imam of King Khalid Grand Mosque in Riyadh, famous for heartfelt recitations"
  },
  {
    id: "ar.hassansaleh",
    name: "Hassan Saleh",
    arabicName: "حسن صالح",
    subfolder: "h_saleh",
    type: "surah",
    surahAudioServer: "https://server16.mp3quran.net/h_saleh/Rewayat-Hafs-A-n-Assem/",
    language: "Arabic",
    style: "Murattal (Hafs)",
    country: "Egypt",
    description: "Known as the صاحب الصوت الشجي (owner of the melodious, soulful voice)"
  },
  {
    id: "ar.faresabbad",
    name: "Fares Abbad",
    arabicName: "فارس عباد",
    subfolder: "Fares_Abbad_64kbps",
    type: "verse",
    surahAudioServer: "https://server8.mp3quran.net/frs_a/",
    quranComId: 8,
    language: "Arabic",
    style: "Murattal (Hafs)",
    country: "Yemen",
    description: "Celebrated Yemeni Qari with a soothing, distinctive vocal melody"
  },
  {
    id: "ar.aymanswed",
    name: "Dr. Ayman Swed",
    arabicName: "د. أيمن رشدي سويد",
    subfolder: "Ayman_Sowaid_64kbps",
    type: "verse",
    surahAudioServer: "https://server8.mp3quran.net/swaid/",
    language: "Arabic",
    style: "Precise Tajweed Rules",
    country: "Syria",
    description: "World authority and master of Quranic phonetics and 10 Qira'at rules"
  },
  {
    id: "ar.alzain",
    name: "Al-Zain Mohamed Ahmed",
    arabicName: "الزين محمد أحمد",
    subfolder: "alzain",
    type: "surah",
    surahAudioServer: "https://server9.mp3quran.net/alzain/",
    language: "Arabic",
    style: "Sudanese Maqam (Hafs)",
    country: "Sudan",
    description: "Beloved Sudanese reciter famous for traditional African-Sudanese Maqam"
  },
  {
    id: "ar.alfatehmuhammadzubair",
    name: "Al-Fateh Muhammad Zubair",
    arabicName: "الفاتح محمد عثمان الزبير",
    subfolder: "fateh",
    type: "surah",
    surahAudioServer: "https://server6.mp3quran.net/fateh/",
    language: "Arabic",
    style: "Al-Duri 'an Abi 'Amr (الدوري عن أبي عمرو)",
    country: "Sudan",
    description: "Authentic recitation in the narration of Al-Duri from Abu 'Amr"
  },

  // Beloved Classical and Contemporary Masters
  {
    id: "ar.alafasy",
    name: "Mishary Rashid Alafasy",
    arabicName: "مشاري بن راشد العفاسي",
    subfolder: "Alafasy_128kbps",
    type: "verse",
    quranComId: 7,
    language: "Arabic",
    style: "Murattal (Hafs)",
    country: "Kuwait"
  },
  {
    id: "ar.abdulbasit",
    name: "AbdulBaset AbdulSamad (Murattal)",
    arabicName: "عبد الباسط عبد الصمد (مرتل)",
    subfolder: "Abdul_Basit_Murattal_192kbps",
    type: "verse",
    quranComId: 2,
    language: "Arabic",
    style: "Classic Murattal",
    country: "Egypt"
  },
  {
    id: "ar.abdulbasit_mujawwad",
    name: "AbdulBaset AbdulSamad (Mujawwad)",
    arabicName: "عبد الباسط عبد الصمد (مجود)",
    subfolder: "Abdul_Basit_Mujawwad_128kbps",
    type: "verse",
    language: "Arabic",
    style: "Classic Mujawwad",
    country: "Egypt"
  },
  {
    id: "ar.sudais",
    name: "Abdul Rahman Al-Sudais",
    arabicName: "عبد الرحمن السديس",
    subfolder: "Abdurrahmaan_As-Sudais_192kbps",
    type: "verse",
    quranComId: 3,
    language: "Arabic",
    style: "Haram Makkah",
    country: "Saudi Arabia"
  },
  {
    id: "ar.maher",
    name: "Maher Al-Muaiqly",
    arabicName: "ماهر المعيقلي",
    subfolder: "Maher_AlMuaiqly_64kbps",
    type: "verse",
    quranComId: 12,
    language: "Arabic",
    style: "Haram Makkah",
    country: "Saudi Arabia"
  },
  {
    id: "ar.yasseraldossari",
    name: "Yasser Al-Dossari",
    arabicName: "ياسر الدوسري",
    subfolder: "Yasser_Ad-Dussary_128kbps",
    type: "verse",
    language: "Arabic",
    style: "Haram Makkah",
    country: "Saudi Arabia"
  },
  {
    id: "ar.nasseralqatami",
    name: "Nasser Al-Qatami",
    arabicName: "ناصر القطامي",
    subfolder: "Nasser_Alqatami_128kbps",
    type: "verse",
    language: "Arabic",
    style: "Murattal (Hafs)",
    country: "Saudi Arabia"
  },
  {
    id: "ar.ghamadi",
    name: "Saad Al-Ghamdi",
    arabicName: "سعد الغامدي",
    subfolder: "Ghamadi_40kbps",
    type: "verse",
    quranComId: 7,
    language: "Arabic",
    style: "Murattal (Hafs)",
    country: "Saudi Arabia"
  },
  {
    id: "ar.husary",
    name: "Mahmoud Khalil Al-Husary (Murattal)",
    arabicName: "محمود خليل الحصري (مرتل)",
    subfolder: "Husary_128kbps",
    type: "verse",
    quranComId: 6,
    language: "Arabic",
    style: "Master of Tajweed",
    country: "Egypt"
  },
  {
    id: "ar.husary_muallim",
    name: "Mahmoud Khalil Al-Husary (Teacher / Muallim)",
    arabicName: "محمود خليل الحصري (المصحف المعلم)",
    subfolder: "Husary_Muallim_128kbps",
    type: "verse",
    language: "Arabic",
    style: "Educational / Muallim",
    country: "Egypt"
  },
  {
    id: "ar.minshawi",
    name: "Mohamed Siddiq Al-Minshawi (Murattal)",
    arabicName: "محمد صديق المنشاوي (مرتل)",
    subfolder: "Minshawy_Murattal_128kbps",
    type: "verse",
    quranComId: 9,
    language: "Arabic",
    style: "Classic Murattal",
    country: "Egypt"
  },
  {
    id: "ar.minshawi_mujawwad",
    name: "Mohamed Siddiq Al-Minshawi (Mujawwad)",
    arabicName: "محمد صديق المنشاوي (مجود)",
    subfolder: "Minshawy_Mujawwad_192kbps",
    type: "verse",
    language: "Arabic",
    style: "Classic Mujawwad",
    country: "Egypt"
  },
  {
    id: "ar.shatri",
    name: "Abu Bakr Al-Shatri",
    arabicName: "أبو بكر الشاطري",
    subfolder: "Abu_Bakr_Ash-Shaatree_128kbps",
    type: "verse",
    quranComId: 4,
    language: "Arabic",
    style: "Murattal (Hafs)",
    country: "Saudi Arabia"
  },
  {
    id: "ar.alijaber",
    name: "Ali Jaber",
    arabicName: "علي عبد الله جابر",
    subfolder: "Ali_Jaber_64kbps",
    type: "verse",
    language: "Arabic",
    style: "Former Imam of Haram",
    country: "Saudi Arabia"
  },
  {
    id: "ar.shuraim",
    name: "Saud Al-Shuraim",
    arabicName: "سعود الشريم",
    subfolder: "Saood_ash-Shuraym_128kbps",
    type: "verse",
    language: "Arabic",
    style: "Haram Makkah",
    country: "Saudi Arabia"
  },
  {
    id: "ar.bukhatir",
    name: "Salah Bukhatir",
    arabicName: "صلاح بوخاطر",
    subfolder: "Salaah_AbdulRahman_Bukhatir_128kbps",
    type: "verse",
    language: "Arabic",
    style: "Murattal",
    country: "UAE"
  },
  {
    id: "ar.muhammadjibreel",
    name: "Muhammad Jibreel",
    arabicName: "محمد جبريل",
    subfolder: "Muhammad_Jibreel_128kbps",
    type: "verse",
    language: "Arabic",
    style: "Murattal",
    country: "Egypt"
  },
  {
    id: "ar.muhammadayyoub",
    name: "Muhammad Ayyub",
    arabicName: "محمد أيوب",
    subfolder: "Muhammad_Ayyoub_128kbps",
    type: "verse",
    language: "Arabic",
    style: "Prophet's Mosque (Madinah)",
    country: "Saudi Arabia"
  },
  {
    id: "ar.hanirifai",
    name: "Hani Ar-Rifai",
    arabicName: "هاني الرفاعي",
    subfolder: "Hani_Rifai_192kbps",
    type: "verse",
    language: "Arabic",
    style: "Emotional Murattal",
    country: "Saudi Arabia"
  },
  {
    id: "ar.hudhaify",
    name: "Ali Al-Hudhaify",
    arabicName: "علي بن عبد الرحمن الحذيفي",
    subfolder: "Hudhaify_128kbps",
    type: "verse",
    language: "Arabic",
    style: "Prophet's Mosque (Madinah)",
    country: "Saudi Arabia"
  },
  {
    id: "ar.abdullahbasfar",
    name: "Abdullah Basfar",
    arabicName: "عبد الله بصفر",
    subfolder: "Abdullah_Basfar_192kbps",
    type: "verse",
    language: "Arabic",
    style: "Murattal",
    country: "Saudi Arabia"
  },
  {
    id: "ar.altunaiji",
    name: "Khalifa Al-Tunaiji",
    arabicName: "خليفة الطنيجي",
    subfolder: "khalefa_al_tunaiji_64kbps",
    type: "verse",
    language: "Arabic",
    style: "Murattal",
    country: "UAE"
  },
  {
    id: "ar.tablaway",
    name: "Mohammad Al-Tablaway",
    arabicName: "محمد محمود الطبلاوي",
    subfolder: "Mohammad_al_Tablaway_128kbps",
    type: "verse",
    language: "Arabic",
    style: "Egyptian Classic",
    country: "Egypt"
  },
  {
    id: "ar.muhsinqasim",
    name: "Muhsin Al-Qasim",
    arabicName: "عبد المحسن القاسم",
    subfolder: "Muhsin_Al_Qasim_192kbps",
    type: "verse",
    language: "Arabic",
    style: "Prophet's Mosque (Madinah)",
    country: "Saudi Arabia"
  },

  // Riwayat & Qira'at (Warsh)
  {
    id: "ar.warsh_dosary",
    name: "Ibrahim Al-Dosary (Warsh 'an Nafi')",
    arabicName: "إبراهيم الدوسري (ورش عن نافع)",
    subfolder: "warsh/warsh_ibrahim_aldosary_128kbps",
    type: "verse",
    language: "Arabic",
    style: "Warsh 'an Nafi'",
    country: "Saudi Arabia",
    description: "Recitation in the narration of Warsh from Nafi'"
  },
  {
    id: "ar.warsh_jazaery",
    name: "Yassin Al-Jazaery (Warsh 'an Nafi')",
    arabicName: "ياسين الجزائري (ورش عن نافع)",
    subfolder: "warsh/warsh_yassin_al_jazaery_64kbps",
    type: "verse",
    language: "Arabic",
    style: "Warsh 'an Nafi'",
    country: "Algeria",
    description: "Authentic North African recitation in Warsh 'an Nafi'"
  },

  // English & Urdu Audio Translations
  {
    id: "en.walk",
    name: "Ibrahim Walk (English Translation - Sahih Int.)",
    arabicName: "إبراهيم ووك (ترجمة صوتية بالإنجليزية)",
    subfolder: "English/Sahih_Intnl_Ibrahim_Walk_192kbps",
    type: "verse",
    language: "English",
    style: "Translation Audio",
    country: "USA / International",
    description: "Full verse-by-verse English audio translation based on Sahih International"
  },
  {
    id: "ur.shamshad",
    name: "Shamshad Ali Khan (Urdu Audio Translation)",
    arabicName: "شمشاد علي خان (ترجمة صوتية بالأوردو)",
    subfolder: "translations/urdu_shamshad_ali_khan_46kbps",
    type: "verse",
    language: "Urdu (اردو)",
    style: "Translation Audio",
    country: "Pakistan",
    description: "Verse-by-verse Urdu translation audio by Shamshad Ali Khan"
  }
];

export const TRANSLATION_EDITIONS: TranslationEdition[] = [
  { id: "ar.muyassar", name: "تفسير الميسر (Al-Tafseer Al-Muyassar)", author: "مجمع الملك فهد لطباعة المصحف", language: "العربية (Arabic Tafsir)" },
  { id: "ar.jalalayn", name: "تفسير الجلالين (Tafsir Al-Jalalayn)", author: "جلال الدين المحلي والسيوطي", language: "العربية (Arabic Tafsir)" },
  { id: "ar.saadi", name: "تفسير السعدي (Taysir Al-Kareem)", author: "الشيخ عبد الرحمن السعدي", language: "العربية (Arabic Tafsir)" },
  { id: "ar.qurtubi", name: "تفسير القرطبي (Tafsir Al-Qurtubi)", author: "الإمام القرطبي", language: "العربية (Arabic Tafsir)" },
  { id: "en.sahih", name: "Sahih International", author: "Sahih International", language: "English" },
  { id: "en.khattab", name: "The Clear Quran", author: "Dr. Mustafa Khattab", language: "English" },
  { id: "en.yusufali", name: "Yusuf Ali", author: "Abdullah Yusuf Ali", language: "English" },
  { id: "en.pickthall", name: "Pickthall", author: "Mohammed Marmaduke Pickthall", language: "English" },
  { id: "ur.maududi", name: "Tafheem-ul-Quran", author: "Abul A'la Maududi", language: "Urdu" },
  { id: "fr.hamidullah", name: "Muhammad Hamidullah", author: "Muhammad Hamidullah", language: "French" },
  { id: "id.indonesian", name: "Bahasa Indonesia", author: "Indonesian Ministry of Religious Affairs", language: "Indonesian" }
];

export const THEMATIC_TOPICS = [
  { id: "patience", title: "Patience & Perseverance (Sabr)", arabic: "الصبر والتحمل", icon: "Anchor", description: "Finding strength, peace, and resilience in difficult times.", verseCount: 103, exampleVerse: "2:153" },
  { id: "mercy", title: "Divine Mercy & Forgiveness (Rahmah)", arabic: "الرحمة والمغفرة", icon: "Heart", description: "The boundless compassion of Allah embracing all sincere hearts.", verseCount: 114, exampleVerse: "39:53" },
  { id: "gratitude", title: "Gratitude & Contentment (Shukr)", arabic: "الشكر والحمد", icon: "Sparkles", description: "Recognizing blessings and nurturing an appreciative soul.", verseCount: 75, exampleVerse: "14:7" },
  { id: "justice", title: "Justice & Ethics ('Adl)", arabic: "العدل والقسط", icon: "Scale", description: "Standing firm for truth, fair dealings, and protecting the vulnerable.", verseCount: 68, exampleVerse: "4:135" },
  { id: "anxiety", title: "Inner Peace & Anxiety Relief (Sakina)", arabic: "السكينة والطمأنينة", icon: "Shield", description: "Verses for calming the troubled heart and trusting divine plans.", verseCount: 42, exampleVerse: "13:28" },
  { id: "parents", title: "Honouring Parents & Family (Birr)", arabic: "بر الوالدين والأهل", icon: "Users", description: "Kindness to mother and father, fostering loving households.", verseCount: 38, exampleVerse: "17:23" },
  { id: "science", title: "Creation, Universe & Signs (Ayat)", arabic: "الكون وعجائب الخلق", icon: "Compass", description: "Cosmic horizons, embryonic stages, stars, and atmospheric cycles.", verseCount: 84, exampleVerse: "41:53" },
  { id: "dua", title: "Supplications of the Prophets (Du'a)", arabic: "أدعية الأنبياء والصالحين", icon: "BookOpen", description: "Heartfelt words of Ibrahim, Musa, Yunus, and Ayyub.", verseCount: 65, exampleVerse: "21:87" }
];

export const RABBANA_DUAS: RabbanaDua[] = [
  {
    id: 1,
    surahNumber: 2,
    surahName: "Al-Baqarah",
    ayahNumber: 201,
    arabic: "رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ",
    transliteration: "Rabbana atina fid-dunya hasanatan wa fil-akhirati hasanatan waqina 'adhaban-nar",
    translation: "Our Lord! Grant us the best in this world and the best in the Hereafter, and protect us from the torment of the Fire.",
    benefit: "The most comprehensive supplication for well-being, success in both worlds, and protection."
  },
  {
    id: 2,
    surahNumber: 3,
    surahName: "Ali 'Imran",
    ayahNumber: 8,
    arabic: "رَبَّنَا لاَ تُزِغْ قُلُوبَنَا بَعْدَ إِذْ هَدَيْتَنَا وَهَبْ لَنَا مِن لَّدُنكَ رَحْمَةً إِنَّكَ أَنتَ الْوَهَّابُ",
    transliteration: "Rabbana la tuzigh qulubana ba'da idh hadaytana wa hab lana mil-ladunka rahmah, innaka antal-Wahhab",
    translation: "Our Lord! Do not let our hearts deviate after You have guided us, and grant us mercy from Yourself. Truly, You are the Bestower of all gifts.",
    benefit: "For steadfastness in faith, avoiding spiritual deviation, and seeking divine grace."
  },
  {
    id: 3,
    surahNumber: 7,
    surahName: "Al-A'raf",
    ayahNumber: 23,
    arabic: "رَبَّنَا ظَلَمْنَا أَنفُسَنَا وَإِن لَّمْ تَغْفِرْ لَنَا وَتَرْحَمْنَا لَنَكُونَنَّ مِنَ الْخَاسِرِينَ",
    transliteration: "Rabbana zalamna anfusana wa il-lam taghfir lana wa tarhamna lanakunanna minal-khasirin",
    translation: "Our Lord! We have wronged ourselves. If You do not forgive us and have mercy upon us, we will surely be among the losers.",
    benefit: "The timeless repentance dua of Adam and Hawwa (Eve) seeking pardon for shortcomings."
  },
  {
    id: 4,
    surahNumber: 25,
    surahName: "Al-Furqan",
    ayahNumber: 74,
    arabic: "رَبَّنَا هَبْ لَنَا مِنْ أَزْوَاجِنَا وَذُرِّيَّاتِنَا قُرَّةَ أَعْيُنٍ وَاجْعَلْنَا لِلْمُتَّقِينَ إِمَامًا",
    transliteration: "Rabbana hab lana min azwajina wa dhurriyyatina qurrata a'yuniw-waj'alna lil-muttaqina imama",
    translation: "Our Lord! Bless us with spouses and offspring who will be the joy of our eyes, and make us role models for the righteous.",
    benefit: "For harmonious marriage, blessed children, and leadership in virtue."
  },
  {
    id: 5,
    surahNumber: 2,
    surahName: "Al-Baqarah",
    ayahNumber: 286,
    arabic: "رَبَّنَا لاَ تُؤَاخِذْنَا إِن نَّسِينَا أَوْ أَخْطَأْنَا رَبَّنَا وَلاَ تَحْمِلْ عَلَيْنَا إِصْرًا كَمَا حَمَلْتَهُ عَلَى الَّذِينَ مِن قَبْلِنَا رَبَّنَا وَلاَ تُحَمِّلْنَا مَا لاَ طَاقَةَ لَنَا بِهِ وَاعْفُ عَنَّا وَاغْفِرْ لَنَا وَارْحَمْنَا أَنتَ مَوْلاَنَا فَانصُرْنَا عَلَى الْقَوْمِ الْكَافِرِينَ",
    transliteration: "Rabbana la tu'akhidhna in-nasina aw akhta'na, Rabbana wa la tahmil 'alayna isran kama hamaltahu 'alal-ladhina min qablina, Rabbana wa la tuhammilna ma la taqata lana bih, wa'fu 'anna waghfir lana warhamna, Anta mawlana fansurna 'alal-qawmil-kafirin",
    translation: "Our Lord! Do not hold us accountable if we forget or make mistakes. Our Lord! Do not place on us a burden like that which You placed on those before us. Our Lord! Do not burden us with what we have no ability to bear. Pardon us, forgive us, and have mercy upon us. You are our Guardian, so grant us victory.",
    benefit: "The legendary concluding verse of Surah Al-Baqarah, a shield against all overwhelming trials."
  },
  {
    id: 6,
    surahNumber: 3,
    surahName: "Ali 'Imran",
    ayahNumber: 16,
    arabic: "رَبَّنَا إِنَّنَا آمَنَّا فَاغْفِرْ لَنَا ذُنُوبَنَا وَقِنَا عَذَابَ النَّارِ",
    transliteration: "Rabbana innana amanna faghfir lana dhunubana waqina 'adhaban-nar",
    translation: "Our Lord! Indeed we have believed, so forgive our sins and protect us from the punishment of the Fire.",
    benefit: "Affirming faith and seeking absolution."
  },
  {
    id: 7,
    surahNumber: 2,
    surahName: "Al-Baqarah",
    ayahNumber: 250,
    arabic: "رَبَّنَا أَفْرِغْ عَلَيْنَا صَبْرًا وَثَبِّتْ أَقْدَامَنَا وَانصُرْنَا عَلَى الْقَوْمِ الْكَافِرِينَ",
    transliteration: "Rabbana afrigh 'alayna sabran wa thabbit aqdamana wansurna 'alal-qawmil-kafirin",
    translation: "Our Lord! Shower us with patience, make our steps firm, and give us victory over the disbelieving people.",
    benefit: "For courage when facing overwhelming adversaries or daunting struggles."
  },
  {
    id: 8,
    surahNumber: 14,
    surahName: "Ibrahim",
    ayahNumber: 40,
    arabic: "رَبِّ اجْعَلْنِي مُقِيمَ الصَّلاَةِ وَمِن ذُرِّيَّتِي رَبَّنَا وَتَقَبَّلْ دُعَاءِ",
    transliteration: "Rabbi-j'alni muqimas-salati wa min dhurriyyati Rabbana wa taqabbal du'a",
    translation: "My Lord! Make me steadfast in prayer, and also some of my offspring. Our Lord, accept my prayer.",
    benefit: "Prophet Ibrahim's prayer for consistency in Salah and righteous lineage."
  }
];

// Fallback pre-packaged complete text for popular and frequently read Surahs to guarantee instant availability
export const PRELOADED_SURAHS: Record<number, { ayahs: Array<{ numberInSurah: number; text: string; translation: string; transliteration: string; juz: number }> }> = {
  1: {
    ayahs: [
      { numberInSurah: 1, text: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ", translation: "In the Name of Allah—the Most Compassionate, Most Merciful.", transliteration: "Bismillaahir-Rahmaanir-Rahiim", juz: 1 },
      { numberInSurah: 2, text: "الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ", translation: "All praise is for Allah—Lord of all worlds,", transliteration: "Alhamdu lillaahi Rabbil 'aalamiin", juz: 1 },
      { numberInSurah: 3, text: "الرَّحْمَٰنِ الرَّحِيمِ", translation: "the Most Compassionate, Most Merciful,", transliteration: "Ar-Rahmaanir-Rahiim", juz: 1 },
      { numberInSurah: 4, text: "مَالِكِ يَوْمِ الدِّينِ", translation: "Master of the Day of Judgment.", transliteration: "Maaliki Yawmid-Diin", juz: 1 },
      { numberInSurah: 5, text: "إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ", translation: "You alone we worship and You alone we ask for help.", transliteration: "Iyyaaka na'budu wa iyyaaka nasta'iin", juz: 1 },
      { numberInSurah: 6, text: "اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ", translation: "Guide us along the Straight Path,", transliteration: "Ihdinas-Siraatal-Mustaqiim", juz: 1 },
      { numberInSurah: 7, text: "صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ", translation: "the Path of those You have blessed—not those who have incurred Your wrath, nor those who have gone astray.", transliteration: "Siraatal-ladhiina an'amta 'alayhim ghayril-maghduubi 'alayhim wa lad-daalliin", juz: 1 }
    ]
  },
  112: {
    ayahs: [
      { numberInSurah: 1, text: "قُلْ هُوَ اللَّهُ أَحَدٌ", translation: "Say, 'He is Allah—One and Indivisible;", transliteration: "Qul Huwal-Laahu Ahad", juz: 30 },
      { numberInSurah: 2, text: "اللَّهُ الصَّمَدُ", translation: "Allah—the Sustainer needed by all, needing none.", transliteration: "Allaahus-Samad", juz: 30 },
      { numberInSurah: 3, text: "لَمْ يَلِدْ وَلَمْ يُولَدْ", translation: "He has never had offspring, nor was He born.", transliteration: "Lam yalid wa lam yuulad", juz: 30 },
      { numberInSurah: 4, text: "وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ", translation: "And there is none comparable to Him.'", transliteration: "Wa lam yakul-lahuu kufuwan ahad", juz: 30 }
    ]
  },
  113: {
    ayahs: [
      { numberInSurah: 1, text: "قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ", translation: "Say, 'I seek refuge in the Lord of the daybreak,", transliteration: "Qul a'uudhu bi-Rabbil-falaq", juz: 30 },
      { numberInSurah: 2, text: "مِن شَرِّ مَا خَلَقَ", translation: "from the evil of whatever He has created,", transliteration: "Min sharri maa khalaq", juz: 30 },
      { numberInSurah: 3, text: "وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ", translation: "and from the evil of the night when darkness settles,", transliteration: "Wa min sharri ghaasiqin idhaa waqab", juz: 30 },
      { numberInSurah: 4, text: "وَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ", translation: "and from the evil of blowers in knots,", transliteration: "Wa min sharrin-naffaathaati fil-'uqad", juz: 30 },
      { numberInSurah: 5, text: "وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ", translation: "and from the evil of an envier when they envy.'", transliteration: "Wa min sharri haasidin idhaa hasad", juz: 30 }
    ]
  },
  114: {
    ayahs: [
      { numberInSurah: 1, text: "قُلْ أَعُوذُ بِرَبِّ النَّاسِ", translation: "Say, 'I seek refuge in the Lord of humanity,", transliteration: "Qul a'uudhu bi-Rabbin-naas", juz: 30 },
      { numberInSurah: 2, text: "مَلِكِ النَّاسِ", translation: "the Sovereign of humanity,", transliteration: "Malikin-naas", juz: 30 },
      { numberInSurah: 3, text: "إِلَٰهِ النَّاسِ", translation: "the God of humanity,", transliteration: "Ilaahin-naas", juz: 30 },
      { numberInSurah: 4, text: "مِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ", translation: "from the evil of the lurking whisperer—", transliteration: "Min sharril-waswaasil-khannaas", juz: 30 },
      { numberInSurah: 5, text: "الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ", translation: "who whispers into the hearts of humanity—", transliteration: "Alladhii yuwaswisu fii suduurin-naas", juz: 30 },
      { numberInSurah: 6, text: "مِنَ الْجِنَّةِ وَالنَّاسِ", translation: "from among jinn and humanity.'", transliteration: "Minal-jinnati wan-naas", juz: 30 }
    ]
  }
};
