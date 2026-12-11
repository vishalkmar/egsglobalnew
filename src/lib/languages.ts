/**
 * World languages for the Translation service (source + destination).
 * Covers the official and widely spoken languages of every country,
 * Indian scheduled/regional languages and major regional/minority languages.
 */
const LANGUAGES = [
  // A
  "Abkhaz", "Acholi", "Afar", "Afrikaans", "Akan", "Albanian", "Amharic", "Arabic",
  "Arabic (Egyptian)", "Arabic (Gulf)", "Arabic (Levantine)", "Arabic (Maghrebi)", "Aragonese",
  "Armenian", "Assamese", "Asturian", "Avar", "Awadhi", "Aymara", "Azerbaijani",
  // B
  "Balinese", "Baluchi", "Bambara", "Bashkir", "Basque", "Belarusian", "Bemba", "Bengali",
  "Berber (Tamazight)", "Bhojpuri", "Bislama", "Bodo", "Bosnian", "Breton", "Bulgarian", "Burmese",
  // C
  "Cantonese", "Catalan", "Cebuano", "Chamorro", "Chechen", "Chhattisgarhi", "Chichewa (Nyanja)",
  "Chinese (Simplified)", "Chinese (Traditional)", "Chuvash", "Cornish", "Corsican", "Cree",
  "Creole (Haitian)", "Creole (Mauritian)", "Creole (Seychellois)", "Croatian", "Czech",
  // D
  "Danish", "Dari", "Dhivehi (Maldivian)", "Dinka", "Dogri", "Dutch", "Dzongkha",
  // E
  "English", "Esperanto", "Estonian", "Ewe",
  // F
  "Faroese", "Fijian", "Filipino (Tagalog)", "Finnish", "Flemish", "Fon", "French", "Frisian", "Fula (Fulani)",
  // G
  "Ga", "Galician", "Ganda (Luganda)", "Garhwali", "Georgian", "German", "Gilbertese (Kiribati)",
  "Greek", "Greenlandic", "Guarani", "Gujarati",
  // H
  "Hakka", "Haryanvi", "Hausa", "Hawaiian", "Hebrew", "Herero", "Hiligaynon", "Hindi", "Hmong",
  "Hokkien", "Hungarian",
  // I
  "Icelandic", "Igbo", "Ilocano", "Indonesian", "Ingush", "Inuktitut", "Irish", "Italian",
  // J
  "Japanese", "Javanese",
  // K
  "Kabyle", "Kannada", "Kanuri", "Kashmiri", "Kazakh", "Khasi", "Khmer", "Kikuyu", "Kinyarwanda",
  "Kirundi", "Komi", "Kongo", "Konkani", "Korean", "Krio", "Kumaoni", "Kurdish (Kurmanji)",
  "Kurdish (Sorani)", "Kyrgyz",
  // L
  "Ladakhi", "Lao", "Latin", "Latvian", "Lepcha", "Lingala", "Lithuanian", "Lombard",
  "Luo", "Luxembourgish",
  // M
  "Macedonian", "Madurese", "Magahi", "Maithili", "Makhuwa", "Malagasy", "Malay", "Malayalam",
  "Maltese", "Mandarin", "Manipuri (Meitei)", "Manx", "Maori", "Mapudungun", "Marathi",
  "Marshallese", "Marwari", "Mende", "Minangkabau", "Mizo", "Moldovan", "Mongolian", "Montenegrin", "Mossi (Mooré)",
  // N
  "Nagamese", "Nauruan", "Navajo", "Ndebele", "Nepali", "Newari", "Niuean", "Norwegian",
  "Norwegian (Bokmål)", "Norwegian (Nynorsk)", "Nuer",
  // O
  "Occitan", "Odia (Oriya)", "Ojibwe", "Oromo", "Ossetian",
  // P
  "Palauan", "Pali", "Pampangan", "Papiamento", "Pashto", "Persian (Farsi)", "Polish",
  "Portuguese", "Portuguese (Brazilian)", "Punjabi (Gurmukhi)", "Punjabi (Shahmukhi)",
  // Q
  "Quechua",
  // R
  "Rajasthani", "Romani", "Romanian", "Romansh", "Russian", "Rusyn",
  // S
  "Sami", "Samoan", "Sango", "Sanskrit", "Santali", "Sardinian", "Scots", "Scottish Gaelic",
  "Serbian", "Sesotho", "Setswana (Tswana)", "Shan", "Shona", "Sicilian", "Sindhi", "Sinhala",
  "Slovak", "Slovenian", "Somali", "Soninke", "Spanish", "Spanish (Latin American)", "Sundanese",
  "Swahili", "Swati (Swazi)", "Swedish", "Swiss German", "Sylheti",
  // T
  "Tahitian", "Tajik", "Tamil", "Tatar", "Telugu", "Tetum", "Thai", "Tibetan", "Tigrinya",
  "Tok Pisin", "Tongan", "Tsonga", "Tulu", "Tumbuka", "Turkish", "Turkmen", "Tuvaluan", "Twi",
  // U
  "Udmurt", "Ukrainian", "Urdu", "Uyghur", "Uzbek",
  // V
  "Venda", "Venetian", "Vietnamese",
  // W
  "Walloon", "Waray", "Welsh", "Wolof",
  // X - Z
  "Xhosa", "Yakut (Sakha)", "Yiddish", "Yoruba", "Zapotec", "Zarma", "Zhuang", "Zulu",
];

export const ALL_LANGUAGES: string[] = Array.from(new Set(LANGUAGES)).sort((a, b) => a.localeCompare(b));
