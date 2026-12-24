// Offline English/Romanized -> Devanagari Unicode -> Kruti Dev 010/011 converter
// Tested against Windows Kruti Dev 011 / 010 & RAJ 07 glyph encoding.
import type { HindiStyle } from './types';

// Exact lexicon of Indian names, surnames, honorifics & towns/villages
const NAME_LEXICON: Record<string, string> = {
  // Relations & common words
  grandfather: 'दादा',
  grandmother: 'दादी',
  father: 'पिता',
  mother: 'माता',
  son: 'बेटा',
  sons: 'बेटे',
  daughter: 'बेटी',
  late: 'स्वर्गीय',
  shri: 'श्री',
  shree: 'श्री',
  smt: 'श्रीमती',
  ji: 'जी',
  bade: 'बड़े',
  chhote: 'छोटे',

  // Male first & compound names
  ram: 'राम',
  lal: 'लाल',
  hari: 'हरि',
  mohan: 'मोहन',
  sohan: 'सोहन',
  rohan: 'रोहन',
  krishna: 'कृष्ण',
  krishan: 'किशन',
  kishan: 'किशन',
  kanhaiya: 'कन्हैया',
  radhe: 'राधे',
  radhey: 'राधे',
  shyam: 'श्याम',
  ghanshyam: 'घनश्याम',
  balram: 'बलराम',
  baldev: 'बलदेव',
  sukhdev: 'सुखदेव',
  mahadev: 'महादेव',
  vasudev: 'वासुदेव',
  jaidev: 'जयदेव',
  harish: 'हरीश',
  girish: 'गिरीश',
  satish: 'सतीश',
  manish: 'मनीष',
  rajesh: 'राजेश',
  ramesh: 'रमेश',
  suresh: 'सुरेश',
  mahesh: 'महेश',
  naresh: 'नरेश',
  dinesh: 'दिनेश',
  rakesh: 'राकेश',
  mukesh: 'मुकेश',
  yogesh: 'योगेश',
  lokesh: 'लोकेश',
  umesh: 'उमेश',
  kamlesh: 'कमलेश',
  vimlesh: 'विमलेश',
  brijesh: 'बृजेश',
  akhilesh: 'अखिलेश',
  mithilesh: 'मिथिलेश',
  ganesh: 'गणेश',
  prakash: 'प्रकाश',
  subhash: 'सुभाष',
  kailash: 'कैलाश',
  vikas: 'विकास',
  vikash: 'विकास',
  vinod: 'विनोद',
  manoj: 'मनोज',
  pramod: 'प्रमोद',
  ashok: 'अशोक',
  alok: 'आलोक',
  anand: 'आनंद',
  arvind: 'अरविंद',
  ravinder: 'रविन्द्र',
  ravindra: 'रवीन्द्र',
  surender: 'सुरेन्द्र',
  surendra: 'सुरेन्द्र',
  narender: 'नरेन्द्र',
  narendra: 'नरेन्द्र',
  mahender: 'महेन्द्र',
  mahendra: 'महेन्द्र',
  rajender: 'राजेन्द्र',
  rajendra: 'राजेन्द्र',
  devender: 'देवेन्द्र',
  devendra: 'देवेन्द्र',
  jitender: 'जितेन्द्र',
  jitendra: 'जितेन्द्र',
  dharmender: 'धर्मेन्द्र',
  dharmendra: 'धर्मेन्द्र',
  bhupender: 'भूपेन्द्र',
  bhupendra: 'भूपेन्द्र',
  yogender: 'योगेन्द्र',
  joginder: 'जोगिन्द्र',
  virender: 'वीरेन्द्र',
  virendra: 'वीरेन्द्र',
  upendra: 'उपेन्द्र',
  kuldeep: 'कुलदीप',
  pradeep: 'प्रदीप',
  pardeep: 'प्रदीप',
  sandeep: 'संदीप',
  mandeep: 'मनदीप',
  jaideep: 'जयदीप',
  deepak: 'दीपक',
  deep: 'दीप',
  pankaj: 'पंकज',
  neeraj: 'नीरज',
  niraj: 'नीरज',
  suraj: 'सूरज',
  dhiraj: 'धीरज',
  dheeraj: 'धीरज',
  sanjay: 'संजय',
  vijay: 'विजय',
  ajay: 'अजय',
  rohit: 'रोहित',
  mohit: 'मोहित',
  ankit: 'अंकित',
  sumit: 'सुमित',
  amit: 'अमित',
  puneet: 'पुनीत',
  punit: 'पुनीत',
  rahul: 'राहुल',
  kapil: 'कपिल',
  sahil: 'साहिल',
  nikhil: 'निखिल',
  akhil: 'अखिल',
  varun: 'वरुण',
  tarun: 'तरुण',
  arun: 'अरुण',
  karan: 'करण',
  charan: 'चरण',
  sharan: 'शरण',
  arjun: 'अर्जुन',
  bharat: 'भरत',
  laxman: 'लक्ष्मण',
  lakshman: 'लक्ष्मण',
  hanuman: 'हनुमान',
  shankar: 'शंकर',
  bhola: 'भोला',
  shiv: 'शिव',
  narayan: 'नारायण',
  narain: 'नारायण',
  vishnu: 'विष्णु',
  govind: 'गोविंद',
  gobind: 'गोविंद',
  gopal: 'गोपाल',
  madhav: 'माधव',
  keshav: 'केशव',
  raghav: 'राघव',
  murlidhar: 'मुरलीधर',
  girdhari: 'गिरधारी',
  giridhar: 'गिरिधर',
  banwari: 'बनवारी',
  bhagwan: 'भगवान',
  balwan: 'बलवान',
  dharam: 'धरम',
  dharma: 'धर्म',
  satpal: 'सतपाल',
  rampal: 'रामपाल',
  dharampal: 'धरमपाल',
  dharmpal: 'धरमपाल',
  mahipal: 'महिपाल',
  jaipal: 'जयपाल',
  shishpal: 'शिशपाल',
  vedpal: 'वेदपाल',
  yashpal: 'यशपाल',
  brijpal: 'बृजपाल',
  surajpal: 'सूरजपाल',
  kripal: 'कृपाल',
  harbans: 'हरबंस',
  gurbachan: 'गुरबचन',
  balbir: 'बलबीर',
  ranbir: 'रणबीर',
  karamvir: 'करमवीर',
  karamveer: 'करमवीर',
  dharmvir: 'धर्मवीर',
  raghuvir: 'रघुवीर',
  mahavir: 'महावीर',
  satbir: 'सतबीर',
  jasbir: 'जसबीर',
  rajbir: 'राजबीर',
  kulbir: 'कुलबीर',
  dalbir: 'दलबीर',
  sukhbir: 'सुखबीर',
  sukhvir: 'सुखवीर',
  rambir: 'रामबीर',
  ramphal: 'रामफल',
  chunni: 'चुन्नी',
  babu: 'बाबू',
  pyare: 'प्यारे',
  nandu: 'नंदू',
  pappu: 'पप्पू',
  bablu: 'बबलू',
  sonu: 'सोनू',
  monu: 'मोनू',
  tinku: 'टिंकू',
  pintu: 'पिंटू',
  bittu: 'बिट्टू',
  raju: 'राजू',
  ranjit: 'रणजीत',
  ranjeet: 'रणजीत',
  manjit: 'मनजीत',
  manjeet: 'मनजीत',
  baljit: 'बलजीत',
  baljeet: 'बलजीत',
  gurmeet: 'गुरमीत',
  harpreet: 'हरप्रीत',
  inderjeet: 'इन्द्रजीत',
  jagdish: 'जगदीश',
  jagat: 'जगत',
  bhagat: 'भगत',
  chander: 'चन्दर',
  chandra: 'चन्द्र',
  ishwar: 'ईश्वर',
  parmeshwar: 'परमेश्वर',
  rameshwar: 'रामेश्वर',
  baleshwar: 'बालेश्वर',
  om: 'ओम',
  prem: 'प्रेम',
  bhim: 'भीम',
  bheem: 'भीम',
  ratan: 'रतन',
  madan: 'मदन',
  kundan: 'कुंदन',
  chandan: 'चंदन',
  nandan: 'नंदन',
  sajjan: 'सज्जन',
  gajanand: 'गजानंद',
  dayanand: 'दयानंद',
  vivekanand: 'विवेकानंद',
  sadanand: 'सदानंद',
  niranjan: 'निरंजन',
  janardan: 'जनार्दन',
  manohar: 'मनोहर',
  banarasi: 'बनारसी',
  kashi: 'काशी',
  tulsi: 'तुलसी',
  tulsidas: 'तुलसीदास',
  kabir: 'कबीर',
  surajbhan: 'सूरजभान',
  chandrabhan: 'चन्द्रभान',
  bhagirath: 'भागीरथ',
  khemchand: 'खेमचंद',
  tekchand: 'टेकचंद',
  meharchand: 'मेहरचंद',
  dhanpat: 'धनपत',
  ganpat: 'गणपत',
  sampat: 'सम्पत',
  gautam: 'गौतम',
  gaurav: 'गौरव',
  saurabh: 'सौरभ',
  ankur: 'अंकुर',
  ankush: 'अंकुश',
  vishal: 'विशाल',
  kunal: 'कुनाल',
  tushar: 'तुषार',
  aman: 'अमन',
  raman: 'रमन',
  naman: 'नमन',
  chaman: 'चमन',
  pawan: 'पवन',
  pavan: 'पवन',
  naveen: 'नवीन',
  navin: 'नवीन',
  praveen: 'प्रवीण',
  pravin: 'प्रवीण',
  sachin: 'सचिन',
  nitin: 'नितिन',
  vipin: 'विपिन',
  jatin: 'जतिन',
  ashwini: 'अश्विनी',
  ashwani: 'अश्वनी',
  harsh: 'हर्ष',
  harshvardhan: 'हर्षवर्धन',
  yash: 'यश',
  yashwant: 'यशवंत',
  dalip: 'दलीप',
  dileep: 'दिलीप',
  dilip: 'दिलीप',
  pratap: 'प्रताप',
  uday: 'उदय',
  surya: 'सूर्य',
  ravi: 'रवि',
  shashi: 'शशि',
  aditya: 'आदित्य',
  abhay: 'अभय',
  abhijeet: 'अभिजीत',
  abhishek: 'अभिषेक',
  akash: 'आकाश',
  aakash: 'आकाश',
  akshay: 'अक्षय',
  anurag: 'अनुराग',
  vivek: 'विवेक',
  hemant: 'हेमंत',
  basant: 'बसंत',
  vasant: 'वसंत',
  nishant: 'निशांत',
  prashant: 'प्रशांत',
  sushant: 'सुशांत',
  vikram: 'विक्रम',
  bikram: 'बिक्रम',
  amar: 'अमर',
  samar: 'समर',
  kamal: 'कमल',
  vimal: 'विमल',
  nirmal: 'निर्मल',
  bimal: 'बिमल',
  atul: 'अतुल',
  anuj: 'अनुज',
  rajiv: 'राजीव',
  rajeev: 'राजीव',
  sanjiv: 'संजीव',
  sanjeev: 'संजीव',
  rajkumar: 'राजकुमार',
  shivkumar: 'शिवकुमार',
  satyanarayan: 'सत्यनारायण',
  omprakash: 'ओमप्रकाश',
  jaiprakash: 'जयप्रकाश',
  girdharilal: 'गिरधारीलाल',
  chunnilal: 'चुन्नीलाल',
  babulal: 'बाबूलाल',
  pyarelal: 'प्यारेलाल',
  ramlal: 'रामलाल',
  mohanlal: 'मोहनलाल',
  sohanlal: 'सोहनलाल',
  hariram: 'हरिराम',
  ramkisan: 'रामकिसन',
  harikishan: 'हरिकिशन',
  ramkishan: 'रामकिशन',
  ramchander: 'रामचन्दर',
  ramchandra: 'रामचन्द्र',
  kashiram: 'काशीराम',
  tejpal: 'तेजपाल',
  nanak: 'नानक',
  gulab: 'गुलाब',
  hazari: 'हज़ारी',
  moolchand: 'मूलचंद',
  mulchand: 'मूलचंद',
  hukam: 'हुकम',
  hukamchand: 'हुकमचंद',
  mangal: 'मंगल',
  mangalchand: 'मंगलचंद',
  budhram: 'बुधराम',
  bhura: 'भूरा',
  kalu: 'कालू',
  nathu: 'नाथू',
  nathuram: 'नाथूराम',
  birbal: 'बीरबल',
  lakhmi: 'लख्मी',
  lakhmichand: 'लख्मीचंद',
  chiranjilal: 'चिरंजीलाल',
  bihari: 'बिहारी',
  banwarilal: 'बनवारीलाल',
  shyamlal: 'श्यामलाल',
  nandlal: 'नंदलाल',
  murari: 'मुरारी',
  murarilal: 'मुरारीलाल',
  gokul: 'गोकुल',
  gokulchand: 'गोकुलचंद',
  daulat: 'दौलत',
  daulatram: 'दौलतराम',
  sitaram: 'सीताराम',
  radhakrishan: 'राधाकिशन',
  jaikishan: 'जयकिशन',
  ramavatar: 'रामावतार',
  ramavtar: 'रामावतार',
  bhanwarlal: 'भंवरलाल',
  kumar: 'कुमार',

  // Female names
  devi: 'देवी',
  kumari: 'कुमारी',
  rani: 'रानी',
  raja: 'राजा',
  mala: 'माला',
  lali: 'लाली',
  bai: 'बाई',
  kaur: 'कौर',
  sita: 'सीता',
  seeta: 'सीता',
  geeta: 'गीता',
  gita: 'गीता',
  radha: 'राधा',
  kamla: 'कमला',
  vimla: 'विमला',
  bimla: 'बिमला',
  nirmala: 'निर्मला',
  sarla: 'सरला',
  sharda: 'शारदा',
  shanti: 'शांति',
  shanta: 'शांता',
  kanta: 'कांता',
  mamta: 'ममता',
  savita: 'सविता',
  savitri: 'सावित्री',
  gayatri: 'गायत्री',
  parvati: 'पार्वती',
  laxmi: 'लक्ष्मी',
  lakshmi: 'लक्ष्मी',
  saraswati: 'सरस्वती',
  durga: 'दुर्गा',
  kali: 'काली',
  ganga: 'गंगा',
  jamuna: 'जमुना',
  yamuna: 'यमुना',
  asha: 'आशा',
  usha: 'उषा',
  rekha: 'रेखा',
  seema: 'सीमा',
  sima: 'सीमा',
  neelam: 'नीलम',
  nilam: 'नीलम',
  poonam: 'पूनम',
  punam: 'पूनम',
  sunita: 'सुनीता',
  anita: 'अनीता',
  kavita: 'कविता',
  babita: 'बबीता',
  lalita: 'ललिता',
  sarita: 'सरिता',
  sangita: 'संगीता',
  sangeeta: 'संगीता',
  vinita: 'विनीता',
  vanita: 'वनिता',
  suman: 'सुमन',
  kiran: 'किरण',
  pooja: 'पूजा',
  puja: 'पूजा',
  priya: 'प्रिया',
  anjali: 'अंजलि',
  preeti: 'प्रीति',
  priti: 'प्रीति',
  neha: 'नेहा',
  nikita: 'निकिता',
  meena: 'मीना',
  mina: 'मीना',
  meera: 'मीरा',
  mira: 'मीरा',
  kaushalya: 'कौशल्या',
  shakuntala: 'शकुंतला',
  sumitra: 'सुमित्रा',
  subhadra: 'सुभद्रा',
  rukmani: 'रुक्मणी',
  rukmini: 'रुक्मिणी',
  yashoda: 'यशोदा',
  devaki: 'देवकी',
  kunti: 'कुंती',
  indira: 'इंदिरा',
  indra: 'इन्द्रा',
  pushpa: 'पुष्पा',
  kusum: 'कुसुम',
  kalawati: 'कलावती',
  kalavati: 'कलावती',
  rampyari: 'रामप्यारी',
  chandrawati: 'चन्द्रावती',
  chandravati: 'चन्द्रावती',
  bhagwati: 'भगवती',
  bhagwani: 'भगवानी',
  phoolwati: 'फूलवती',
  rajbala: 'राजबाला',
  bala: 'बाला',
  satyawati: 'सत्यवती',
  satyavati: 'सत्यवती',
  premwati: 'प्रेमवती',
  santosh: 'संतोष',
  saroj: 'सरोज',
  sudesh: 'सुदेश',
  sudha: 'सुधा',
  vibha: 'विभा',
  prabha: 'प्रभा',
  pratibha: 'प्रतिभा',
  renu: 'रेणु',
  manju: 'मंजू',
  anju: 'अंजू',
  sanju: 'संजू',
  ranju: 'रंजू',
  ritu: 'ऋतु',
  kajal: 'काजल',
  payal: 'पायल',
  komal: 'कोमल',
  sonal: 'सोनल',
  sonam: 'सोनम',
  sapna: 'सपना',
  vandana: 'वंदना',
  archana: 'अर्चना',
  kalpana: 'कल्पना',
  bhawna: 'भावना',
  bhavana: 'भावना',
  deepika: 'दीपिका',
  rashmi: 'रश्मि',
  jyoti: 'ज्योति',
  aarti: 'आरती',
  arti: 'आरती',
  swati: 'स्वाति',
  shruti: 'श्रुति',
  shweta: 'श्वेता',
  nidhi: 'निधि',
  vidhi: 'विधि',
  divya: 'दिव्या',
  kavya: 'काव्या',
  navya: 'नव्या',
  ananya: 'अनन्या',
  tanvi: 'तन्वी',
  aditi: 'अदिति',
  radhika: 'राधिका',
  kritika: 'कृतिका',
  ritika: 'रीतिका',
  monika: 'मोनिका',
  sonika: 'सोनिका',
  varsha: 'वर्षा',
  nisha: 'निशा',
  disha: 'दिशा',
  isha: 'ईशा',
  chanda: 'चंदा',
  chandni: 'चांदनी',
  roshni: 'रोशनी',

  // Surnames & Gotras
  sharma: 'शर्मा',
  verma: 'वर्मा',
  gupta: 'गुप्ता',
  aggarwal: 'अग्रवाल',
  agarwal: 'अग्रवाल',
  agrawal: 'अग्रवाल',
  garg: 'गर्ग',
  bansal: 'बंसल',
  goel: 'गोयल',
  goyal: 'गोयल',
  mittal: 'मित्तल',
  jindal: 'जिंदल',
  singla: 'सिंगला',
  kansal: 'कंसल',
  tayal: 'तायल',
  singh: 'सिंह',
  yadav: 'यादव',
  rao: 'राव',
  ahir: 'अहीर',
  chaudhary: 'चौधरी',
  choudhary: 'चौधरी',
  malik: 'मलिक',
  hooda: 'हुड्डा',
  sangwan: 'सांगवान',
  phogat: 'फोगाट',
  ahlawat: 'अहलावत',
  dahiya: 'दहिया',
  sheoran: 'श्योराण',
  bishnoi: 'बिश्नोई',
  pawar: 'पवार',
  panwar: 'पंवार',
  tanwar: 'तँवर',
  chauhan: 'चौहान',
  rajput: 'राजपूत',
  thakur: 'ठाकुर',
  pandit: 'पंडित',
  joshi: 'जोशी',
  tiwari: 'तिवारी',
  tewari: 'तिवारी',
  mishra: 'मिश्रा',
  shukla: 'शुक्ला',
  dubey: 'दुबे',
  dwivedi: 'द्विवेदी',
  pandey: 'पांडे',
  tripathi: 'त्रिपाठी',
  chaturvedi: 'चतुर्वेदी',
  trivedi: 'त्रिवेदी',
  pathak: 'पाठक',
  upadhyay: 'उपाध्याय',
  bhardwaj: 'भारद्वाज',
  parashar: 'पाराशर',
  kaushik: 'कौशिक',
  vashisth: 'वशिष्ठ',
  shastri: 'शास्त्री',
  patel: 'पटेल',
  mehta: 'मेहता',
  shah: 'शाह',
  jain: 'जैन',
  saini: 'सैनी',
  kamboj: 'कम्बोज',
  jangra: 'जांगड़ा',
  jangid: 'जांगिड़',
  panchal: 'पांचाल',
  lamba: 'लाम्बा',
  kadian: 'कादियान',
  punia: 'पूनिया',
  poonia: 'पूनिया',
  deswal: 'देशवाल',
  deshwal: 'देशवाल',
  grewal: 'ग्रेवाल',
  gill: 'गिल',
  sidhu: 'सिद्धू',
  sandhu: 'संधू',
  dhillon: 'ढिल्लों',
  brar: 'बराड़',
  bains: 'बैंस',
  chahal: 'चहल',
  mann: 'मान',
  maan: 'मान',
  khanna: 'खन्ना',
  kapoor: 'कपूर',
  malhotra: 'मल्होत्रा',
  chopra: 'चोपड़ा',
  bhatia: 'भाटिया',
  arora: 'अरोड़ा',
  mehra: 'मेहरा',
  sethi: 'सेठी',
  tandon: 'टंडन',
  khurana: 'खुराना',
  kakkar: 'कक्कड़',
  sood: 'सूद',
  saxena: 'सक्सेना',
  srivastava: 'श्रीवास्तव',
  mathur: 'माथुर',
  bhatnagar: 'भटनागर',
  rastogi: 'रस्तोगी',
  kashyap: 'कश्यप',
  prajapati: 'प्रजापति',
  soni: 'सोनी',
  khatri: 'खत्री',
  chawla: 'चावला',
  grover: 'ग्रोवर',
  ahuja: 'आहूजा',
  luthra: 'लूथरा',
  chhabra: 'छाबड़ा',
  dua: 'दुआ',
  sachdeva: 'सचदेवा',
  trehan: 'त्रेहन',
  marwah: 'मारवाह',
  kohli: 'कोहली',
  narula: 'नरूला',
  bedi: 'बेदी',
  bajaj: 'बजाज',
  chadha: 'चड्ढा',
  talwar: 'तलवार',
  bakshi: 'बख्शी',

  // Towns, districts & states
  hisar: 'हिसार',
  bhiwani: 'भिवानी',
  rohtak: 'रोहतक',
  sirsa: 'सिरसा',
  fatehabad: 'फतेहाबाद',
  jind: 'जींद',
  kaithal: 'कैथल',
  karnal: 'करनाल',
  panipat: 'पानीपत',
  sonipat: 'सोनीपत',
  jhajjar: 'झज्जर',
  gurgaon: 'गुड़गाँव',
  gurugram: 'गुरुग्राम',
  faridabad: 'फरीदाबाद',
  rewari: 'रेवाड़ी',
  mahendragarh: 'महेन्द्रगढ़',
  narnaul: 'नारनौल',
  dadri: 'दादरी',
  ambala: 'अम्बाला',
  kurukshetra: 'कुरुक्षेत्र',
  yamunanagar: 'यमुनानगर',
  panchkula: 'पंचकूला',
  hansi: 'हांसी',
  tohana: 'टोहाना',
  barwala: 'बरवाला',
  adampur: 'आदमपुर',
  uklana: 'उकलाना',
  narwana: 'नरवाना',
  narnaund: 'नारनौंद',
  bikaner: 'बीकानेर',
  jaipur: 'जयपुर',
  jodhpur: 'जोधपुर',
  sikar: 'सीकर',
  jhunjhunu: 'झुंझुनूं',
  churu: 'चूरू',
  hanumangarh: 'हनुमानगढ़',
  ganganagar: 'गंगानगर',
  alwar: 'अलवर',
  kota: 'कोटा',
  ajmer: 'अजमेर',
  udaipur: 'उदयपुर',
  pilani: 'पिलानी',
  bhopal: 'भोपाल',
  indore: 'इन्दौर',
  lucknow: 'लखनऊ',
  kanpur: 'कानपुर',
  varanasi: 'वाराणसी',
  agra: 'आगरा',
  meerut: 'मेरठ',
  ghaziabad: 'गाज़ियाबाद',
  noida: 'नोएडा',
  chandigarh: 'चंडीगढ़',
  ludhiana: 'लुधियाना',
  amritsar: 'अमृतसर',
  jalandhar: 'जालंधर',
  patiala: 'पटियाला',
  bathinda: 'बठिंडा',
  delhi: 'दिल्ली',
  mumbai: 'मुंबई',
  pune: 'पुणे',
  rajasthan: 'राजस्थान',
  haryana: 'हरियाणा',
  punjab: 'पंजाब',
  india: 'भारत',
  bharatvarsh: 'भारतवर्ष',
};

const COMPOUND_SUFFIXES: Array<[string, string]> = [
  ['prakash', 'प्रकाश'],
  ['narayan', 'नारायण'],
  ['krishna', 'कृष्ण'],
  ['kishan', 'किशन'],
  ['kisan', 'किसन'],
  ['chandra', 'चन्द्र'],
  ['chander', 'चन्दर'],
  ['kumari', 'कुमारी'],
  ['kumar', 'कुमार'],
  ['singh', 'सिंह'],
  ['chand', 'चंद'],
  ['devi', 'देवी'],
  ['wati', 'वती'],
  ['vati', 'वती'],
  ['mati', 'मती'],
  ['bala', 'बाला'],
  ['lata', 'लता'],
  ['bhan', 'भान'],
  ['nath', 'नाथ'],
  ['dutt', 'दत्त'],
  ['veer', 'वीर'],
  ['vir', 'वीर'],
  ['bir', 'बीर'],
  ['phal', 'फल'],
  ['dass', 'दास'],
  ['das', 'दास'],
  ['ram', 'राम'],
  ['lal', 'लाल'],
  ['pal', 'पाल'],
  ['dev', 'देव'],
  ['mal', 'मल'],
];

const CASUAL_PHRASE_MAP: Array<[RegExp, string]> = [
  [/\[unknown\s+gggg-grandfather\]/gi, 'पता नहीं परपर दादा'],
  [/\[unknown\s+gggg-grandmother\]/gi, 'पता नहीं परपर दादी'],
  [/\[unknown\s+ggg-grandfather\]/gi, 'पता नहीं पर-परदादा'],
  [/\[unknown\s+ggg-grandmother\]/gi, 'पता नहीं पर-परदादी'],
  [/\[unknown\s+gg-grandfather\]/gi, 'पता नहीं परदादा'],
  [/\[unknown\s+gg-grandmother\]/gi, 'पता नहीं परदादी'],
  [/\[unknown\s+great-grandfather\]/gi, 'पता नहीं परदादा'],
  [/\[unknown\s+great-grandmother\]/gi, 'पता नहीं परदादी'],
  [/\[unknown\s+grandfather\]/gi, 'पता नहीं दादा'],
  [/\[unknown\s+grandmother\]/gi, 'पता नहीं दादी'],
  [/\[unknown\s+maternal\s+gggg-grandfather\]/gi, 'पता नहीं परपर नाना'],
  [/\[unknown\s+maternal\s+gggg-grandmother\]/gi, 'पता नहीं परपर नानी'],
  [/\[unknown\s+maternal\s+ancestor\]/gi, 'पता नहीं नाना बड़े'],
  [/\[unknown\s+ancestor\]/gi, 'पता नहीं बड़े-बुजुर्ग'],
  [/\[unknown\s+spouse\]/gi, 'पता नहीं साथी'],
  [/\[new\s+member\]/gi, 'नया नाम'],
  [/\[new\s+child\]/gi, 'नया नाम'],
  [/\[unknown\]/gi, 'पता नहीं'],
  [/\bunknown\b/gi, 'पता नहीं'],
  [/\bfamily\s+lineage\b/gi, 'परिवार की पीढ़ी'],
  [/\bgggg-grandfather\b/gi, 'परपर दादा'],
  [/\bgggg-grandmother\b/gi, 'परपर दादी'],
  [/\bvillage\b/gi, 'गाँव'],
  [/\bliving\b/gi, 'जिंदा'],
];

const SHUDH_PHRASE_MAP: Array<[RegExp, string]> = [
  [/\[unknown\s+gggg-grandfather\]/gi, 'अज्ञात परपर-परदादा'],
  [/\[unknown\s+gggg-grandmother\]/gi, 'अज्ञात परपर-परदादी'],
  [/\[unknown\s+ggg-grandfather\]/gi, 'अज्ञात पर-परदादा'],
  [/\[unknown\s+ggg-grandmother\]/gi, 'अज्ञात पर-परदादी'],
  [/\[unknown\s+gg-grandfather\]/gi, 'अज्ञात परदादा'],
  [/\[unknown\s+gg-grandmother\]/gi, 'अज्ञात परदादी'],
  [/\[unknown\s+great-grandfather\]/gi, 'अज्ञात परदादा'],
  [/\[unknown\s+great-grandmother\]/gi, 'अज्ञात परदादी'],
  [/\[unknown\s+grandfather\]/gi, 'अज्ञात दादा'],
  [/\[unknown\s+grandmother\]/gi, 'अज्ञात दादी'],
  [/\[unknown\s+maternal\s+gggg-grandfather\]/gi, 'अज्ञात परपर-परनाना'],
  [/\[unknown\s+maternal\s+gggg-grandmother\]/gi, 'अज्ञात परपर-परनानी'],
  [/\[unknown\s+maternal\s+ancestor\]/gi, 'अज्ञात नाना पूर्वज'],
  [/\[unknown\s+ancestor\]/gi, 'अज्ञात पूर्वज'],
  [/\[unknown\s+spouse\]/gi, 'अज्ञात जीवनसाथी'],
  [/\[new\s+member\]/gi, 'नया सदस्य'],
  [/\[new\s+child\]/gi, 'नया सदस्य'],
  [/\[unknown\]/gi, 'अज्ञात'],
  [/\bunknown\b/gi, 'अज्ञात'],
  [/\bfamily\s+lineage\b/gi, 'परिवार वंशावली'],
  [/\bgggg-grandfather\b/gi, 'परपर-परदादा'],
  [/\bgggg-grandmother\b/gi, 'परपर-परदादी'],
  [/\bvillage\b/gi, 'ग्राम'],
  [/\bliving\b/gi, 'जीवित'],
];

const CONSONANT_TOKENS: Array<[string, string]> = [
  ['ksh', 'क्ष'],
  ['shr', 'श्र'],
  ['gya', 'ज्ञ'],
  ['chh', 'छ'],
  ['kh', 'ख'],
  ['gh', 'घ'],
  ['ch', 'च'],
  ['jh', 'झ'],
  ['th', 'थ'],
  ['dh', 'ध'],
  ['ph', 'फ'],
  ['bh', 'भ'],
  ['sh', 'श'],
  ['tr', 'त्र'],
  ['k', 'क'],
  ['g', 'ग'],
  ['j', 'ज'],
  ['t', 'त'],
  ['d', 'द'],
  ['n', 'न'],
  ['p', 'प'],
  ['f', 'फ'],
  ['b', 'ब'],
  ['m', 'म'],
  ['y', 'य'],
  ['r', 'र'],
  ['l', 'ल'],
  ['v', 'व'],
  ['w', 'व'],
  ['s', 'स'],
  ['h', 'ह'],
  ['z', 'ज़'],
  ['q', 'क'],
  ['c', 'क'],
  ['x', 'क्स'],
];

const INDEP_VOWELS: Array<[string, string]> = [
  ['aa', 'आ'],
  ['ai', 'ऐ'],
  ['au', 'औ'],
  ['ee', 'ई'],
  ['oo', 'ऊ'],
  ['ei', 'ऐ'],
  ['ou', 'औ'],
  ['a', 'अ'],
  ['i', 'इ'],
  ['u', 'उ'],
  ['e', 'ए'],
  ['o', 'ओ'],
];

const MATRAS: Array<[string, string]> = [
  ['aa', 'ा'],
  ['ai', 'ै'],
  ['au', 'ौ'],
  ['ee', 'ी'],
  ['ii', 'ी'],
  ['oo', 'ू'],
  ['uu', 'ू'],
  ['ae', 'ै'],
  ['ei', 'ै'],
  ['ou', 'ौ'],
  ['a', ''],
  ['i', 'ि'],
  ['u', 'ु'],
  ['e', 'े'],
  ['o', 'ो'],
];

// Genuine consonant clusters that use halant in English->Hindi transliteration
const TRUE_CONJUNCT_PAIRS = new Set([
  'pr', 'kr', 'gr', 'br', 'dr', 'tr', 'sr', 'vr', 'mr', 'hr',
  'st', 'sk', 'sp', 'sm', 'sw', 'sv', 'sn', 'shw', 'shv',
  'ky', 'ty', 'dy', 'ny', 'py', 'vy', 'ry', 'hy', 'sy', 'ly',
  'kt', 'pt', 'gn', 'hm', 'hn', 'hl', 'kl', 'gl', 'pl', 'bl',
  'kk', 'tt', 'dd', 'pp', 'bb', 'nn', 'mm', 'll', 'ss', 'jj',
]);

function peekConsonant(lower: string, idx: number): string {
  for (const [pat] of CONSONANT_TOKENS) {
    if (lower.startsWith(pat, idx)) return pat;
  }
  return '';
}

function phoneticRomanWordToDevanagari(word: string): string {
  const lower = word.toLowerCase();
  if (!/[a-z]/.test(lower)) return word;

  let out = '';
  let i = 0;

  while (i < lower.length) {
    const ch = lower[i];
    if (!/[a-z]/.test(ch)) {
      out += word[i];
      i++;
      continue;
    }

    let matchedCons = '';
    let consDeva = '';
    for (const [pat, deva] of CONSONANT_TOKENS) {
      if (lower.startsWith(pat, i)) {
        matchedCons = pat;
        consDeva = deva;
        break;
      }
    }

    if (matchedCons) {
      i += matchedCons.length;

      // Handle double consonant like 'tt', 'll', 'nn', 'ss', 'kk', 'mm', 'pp' -> half + full
      if (
        matchedCons.length === 1 &&
        i < lower.length &&
        lower[i] === matchedCons &&
        'ktdpbnmls'.includes(matchedCons)
      ) {
        out += consDeva + '्';
        continue;
      }

      // Check trailing vowel after consonant
      let matchedVowel = '';
      let matra = '';
      for (const [vPat, vMatra] of MATRAS) {
        if (lower.startsWith(vPat, i)) {
          matchedVowel = vPat;
          matra = vMatra;
          break;
        }
      }

      if (matchedVowel) {
        const atWordEnd = i + matchedVowel.length === lower.length;
        if (matchedVowel === 'a' && atWordEnd && out.length > 0) {
          matra = 'ा';
        } else if (matchedVowel === 'i' && atWordEnd && out.length > 0) {
          matra = 'ी';
        } else if (matchedVowel === 'u' && atWordEnd && out.length > 0) {
          matra = 'ू';
        }
        i += matchedVowel.length;
        out += consDeva + matra;
      } else {
        const nextCons = i < lower.length ? peekConsonant(lower, i) : '';
        if (nextCons) {
          const pair = matchedCons + nextCons;
          // Nasal 'n' before velars/palatals/retroflexes/dentals/sibilants (not final)
          if (
            matchedCons === 'n' &&
            out.length > 0 &&
            'kgcjtdsh'.includes(nextCons[0]) &&
            i + nextCons.length < lower.length
          ) {
            out += 'ं';
          } else if (
            matchedCons === 'm' &&
            out.length > 0 &&
            (nextCons === 'p' || nextCons === 'b') &&
            i + nextCons.length < lower.length
          ) {
            out += 'ं';
          } else if (matchedCons === 'r' && out.length > 0) {
            // 'r' before another consonant -> Reph (e.g. Harsh -> हर्ष, Kartik -> कार्तिक)
            out += 'र' + '्';
          } else if (TRUE_CONJUNCT_PAIRS.has(pair)) {
            out += consDeva + '्';
          } else {
            // Standard Hindi schwa-full syllable break (e.g. Kamla -> कमला, Mamta -> ममता)
            out += consDeva;
          }
        } else {
          out += consDeva;
        }
      }
    } else {
      let matchedIndep = '';
      let indepDeva = '';
      for (const [vPat, vDeva] of INDEP_VOWELS) {
        if (lower.startsWith(vPat, i)) {
          matchedIndep = vPat;
          indepDeva = vDeva;
          break;
        }
      }
      if (matchedIndep) {
        i += matchedIndep.length;
        out += indepDeva;
      } else {
        out += word[i];
        i++;
      }
    }
  }

  return out;
}

function romanWordToDevanagari(word: string): string {
  const lower = word.toLowerCase();
  if (!/[a-z]/.test(lower)) return word;

  if (lower in NAME_LEXICON) {
    return NAME_LEXICON[lower];
  }

  // Try splitting attached compound suffixes (e.g. Ramkisan, Ramlal, Sitadevi, Dharampal)
  for (const [suf, sufDeva] of COMPOUND_SUFFIXES) {
    if (lower.endsWith(suf) && lower.length - suf.length >= 2) {
      const prefix = lower.slice(0, lower.length - suf.length);
      const prefixDeva = prefix in NAME_LEXICON ? NAME_LEXICON[prefix] : phoneticRomanWordToDevanagari(prefix);
      return prefixDeva + sufDeva;
    }
  }

  return phoneticRomanWordToDevanagari(word);
}

export function englishToDevanagari(input: string, style: HindiStyle = 'casual'): string {
  if (!input.trim()) return '';
  if (/[\u0900-\u097F]/.test(input)) return input;

  let text = input;
  const map = style === 'shudh' ? SHUDH_PHRASE_MAP : CASUAL_PHRASE_MAP;
  for (const [rx, rep] of map) {
    text = text.replace(rx, rep);
  }
  return text.replace(/[A-Za-z]+/g, (w) => romanWordToDevanagari(w));
}

// =========================================================================
// Exact Unicode Devanagari -> Kruti Dev 010 / 011 ASCII Converter
// =========================================================================

const KD_CONSONANTS: Record<string, { full: string; half: string }> = {
  'क': { full: 'd', half: 'D' },
  'ख': { full: '[k', half: '[' },
  'ग': { full: 'x', half: 'X' },
  'घ': { full: '?k', half: '?' },
  'ङ': { full: '³', half: '³~' },
  'च': { full: 'p', half: 'P' },
  'छ': { full: 'N', half: 'N~' },
  'ज': { full: 't', half: 'T' },
  'झ': { full: '>', half: '>~' },
  'ञ': { full: '¥', half: '¥~' },
  'ट': { full: 'V', half: 'V~' },
  'ठ': { full: 'B', half: 'B~' },
  'ड': { full: 'M', half: 'M~' },
  'ढ': { full: '<', half: '<~' },
  'ण': { full: '.k', half: '.' },
  'त': { full: 'r', half: 'R' },
  'थ': { full: 'Fk', half: 'F' },
  'द': { full: 'n', half: 'n~' },
  'ध': { full: '/k', half: '/' },
  'न': { full: 'u', half: 'U' },
  'प': { full: 'i', half: 'I' },
  'फ': { full: 'Q', half: 'Q~' },
  'ब': { full: 'c', half: 'C' },
  'भ': { full: 'Hk', half: 'H' },
  'म': { full: 'e', half: 'E' },
  'य': { full: ';', half: '¸' },
  'र': { full: 'j', half: 'j~' },
  'ल': { full: 'y', half: 'Y' },
  'व': { full: 'o', half: 'O' },
  'श': { full: "'k", half: "'" },
  'ष': { full: '"k', half: '"' },
  'स': { full: 'l', half: 'L' },
  'ह': { full: 'g', half: 'g~' },
  '\u0958': { full: 'd+', half: 'D+' },
  '\u0959': { full: '[k+', half: '[+' },
  '\u095a': { full: 'x+', half: 'X+' },
  '\u095b': { full: 't+', half: 'T+' },
  '\u095c': { full: 'M+', half: 'M+~' },
  '\u095d': { full: '<+', half: '<+~' },
  '\u095e': { full: 'Q+', half: 'Q+~' },
};

const KD_CONJUNCTS: Array<[string, { full: string; half: string }]> = [
  ['क्ष', { full: '{k', half: '{' }],
  ['त्र', { full: '=', half: '=k~' }],
  ['ज्ञ', { full: 'K', half: 'K~' }],
  ['श्र', { full: 'J', half: 'J~' }],
  ['त्त', { full: 'Ùk', half: 'Ù' }],
  ['क्त', { full: 'Dr', half: 'Dr~' }],
  ['द्द', { full: 'í', half: 'í~' }],
  ['द्ध', { full: ')', half: ')~' }],
  ['द्व', { full: '}', half: '}~' }],
  ['द्य', { full: '|', half: '|~' }],
  ['हृ', { full: 'ân', half: 'ân~' }],
  ['ह्म', { full: 'g~e', half: 'g~E' }],
];

const KD_VOWELS: Record<string, string> = {
  'अ': 'v',
  'आ': 'vk',
  'इ': 'b',
  'ई': 'bZ',
  'उ': 'm',
  'ऊ': 'Å',
  'ऋ': '_',
  'ए': ',',
  'ऐ': ',s',
  'ओ': 'vks',
  'औ': 'vkS',
  'अं': 'va',
  'अः': 'v%',
};

const KD_MATRAS: Record<string, string> = {
  'ा': 'k',
  'ी': 'h',
  'ु': 'q',
  'ू': 'w',
  'ृ': '`',
  'े': 's',
  'ै': 'S',
  'ो': 'ks',
  'ौ': 'kS',
  'ं': 'a',
  'ँ': '¡',
  'ः': '%',
};

const ROUND_PADENA_RA = new Set(['ट', 'ठ', 'ड', 'ढ', 'छ', 'ड़', 'ढ़']);

const HALANT = '\u094d';
const CHHOTI_I = '\u093f';
const NUKTA = '\u093c';

function isConsonantChar(ch: string): boolean {
  return ch in KD_CONSONANTS;
}

export function unicodeToKrutiDev(unicodeInput: string): string {
  if (!unicodeInput) return '';
  // Normalize nukta combinations to precomposed NFC characters
  let src = unicodeInput
    .replace(/\u0915\u093c/g, '\u0958')
    .replace(/\u0916\u093c/g, '\u0959')
    .replace(/\u0917\u093c/g, '\u095a')
    .replace(/\u091c\u093c/g, '\u095b')
    .replace(/\u0921\u093c/g, '\u095c')
    .replace(/\u0922\u093c/g, '\u095d')
    .replace(/\u092b\u093c/g, '\u095e');

  let res = '';
  let i = 0;

  while (i < src.length) {
    // Check for Reph (र् followed by consonant)
    let hasReph = false;
    if (
      src[i] === 'र' &&
      src[i + 1] === HALANT &&
      i + 2 < src.length &&
      isConsonantChar(src[i + 2])
    ) {
      hasReph = true;
      i += 2;
    }

    // Parse a syllable starting with optional half-consonant chain + base consonant + optional rakar + matra + modifiers
    if (isConsonantChar(src[i])) {
      let halfPrefix = '';
      // Collect half-consonant prefixes (C + ् + nextC) unless conjunct or rakar
      while (i < src.length) {
        // Check special conjuncts like क्ष, त्र, ज्ञ, श्र, त्त, क्त
        let matchedConjHalf = false;
        let stopAtBaseConj = false;
        for (const [conj, kd] of KD_CONJUNCTS) {
          if (src.startsWith(conj, i)) {
            const afterIdx = i + conj.length;
            if (src[afterIdx] === HALANT && afterIdx + 1 < src.length && isConsonantChar(src[afterIdx + 1])) {
              halfPrefix += kd.half;
              i = afterIdx + 1;
              matchedConjHalf = true;
            } else {
              // This conjunct IS the base syllable (e.g. ज्ञ in अज्ञात, क्ष in कक्षा)
              stopAtBaseConj = true;
            }
            break;
          }
        }
        if (stopAtBaseConj) break;
        if (matchedConjHalf) continue;

        if (
          isConsonantChar(src[i]) &&
          src[i + 1] === HALANT &&
          i + 2 < src.length &&
          isConsonantChar(src[i + 2]) &&
          src[i + 2] !== 'र'
        ) {
          halfPrefix += KD_CONSONANTS[src[i]].half;
          i += 2;
          continue;
        }
        break;
      }

      // Now parse base consonant (check conjuncts first)
      let baseKd = '';
      let matchedBaseConj = false;
      for (const [conj, kd] of KD_CONJUNCTS) {
        if (src.startsWith(conj, i)) {
          baseKd = kd.full;
          i += conj.length;
          matchedBaseConj = true;
          break;
        }
      }

      if (!matchedBaseConj) {
        if (src[i + 1] === HALANT && src[i + 2] === 'र') {
          // Padena Rakar (क्र, प्र, ग्र, ट्र, ड्र)
          const c = src[i];
          if (ROUND_PADENA_RA.has(c)) {
            baseKd = KD_CONSONANTS[c].full + 'ª';
          } else if (c === 'त') {
            baseKd = '=';
          } else if (c === 'श') {
            baseKd = 'J';
          } else if (c === 'द') {
            baseKd = 'nz';
          } else if (c === 'क') {
            baseKd = 'Ø';
          } else if (c === 'प') {
            baseKd = 'iz';
          } else {
            baseKd = KD_CONSONANTS[c].half + 'z';
          }
          i += 3;
        } else if (src[i + 1] === HALANT) {
          // Standalone halant consonant
          baseKd = KD_CONSONANTS[src[i]].half;
          i += 2;
        } else {
          baseKd = KD_CONSONANTS[src[i]].full;
          i += 1;
        }
      }

      // Consume optional Nukta if missed
      if (src[i] === NUKTA) {
        i += 1;
      }

      // Consume matra & nasal/visarga modifiers
      let hasChhotiI = false;
      let postMatras = '';
      while (i < src.length) {
        if (src[i] === CHHOTI_I) {
          hasChhotiI = true;
          i += 1;
        } else if (src[i] in KD_MATRAS) {
          postMatras += KD_MATRAS[src[i]];
          i += 1;
        } else {
          break;
        }
      }

      const syllable =
        (hasChhotiI ? 'f' : '') +
        halfPrefix +
        baseKd +
        postMatras +
        (hasReph ? 'Z' : '');
      res += syllable;
      continue;
    }

    // Independent vowels (also handle अं / अः)
    if (src.startsWith('अं', i)) {
      res += KD_VOWELS['अं'];
      i += 2;
      continue;
    }
    if (src.startsWith('अः', i)) {
      res += KD_VOWELS['अः'];
      i += 2;
      continue;
    }
    if (src[i] in KD_VOWELS) {
      res += KD_VOWELS[src[i]] + (hasReph ? 'Z' : '');
      i += 1;
      continue;
    }

    // Punctuation mapping for Kruti Dev
    const ch = src[i];
    if (ch === '-') res += '&';
    else if (ch === '।') res += 'A';
    else if (ch === '?') res += '\\';
    else if (ch === '[' || ch === ']') res += '';
    else res += ch;
    i += 1;
  }

  return res;
}

export function toKrutiDev(
  input: string,
  overrideKruti?: string,
  style: HindiStyle = 'casual'
): string {
  if (overrideKruti && overrideKruti.trim().length > 0) {
    // If user typed Devanagari Unicode inside override box, auto-convert to Kruti Dev!
    if (/[\u0900-\u097F]/.test(overrideKruti)) {
      return unicodeToKrutiDev(overrideKruti);
    }
    return overrideKruti;
  }
  const deva = englishToDevanagari(input, style);
  return unicodeToKrutiDev(deva);
}
