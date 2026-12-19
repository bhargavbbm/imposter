import { category } from './dsl'

export default category('desi', 'Desi culture', '🪔', 'Festivals, traditions, places and everyday life across India, Nepal and Bengal', (s) => [
  s('indian-festivals', 'Indian festivals', '🎆', `
    Diwali, Holi, Navratri, Dussehra
    Raksha Bandhan, Bhai Dooj, Karva Chauth, Teej
    Eid al-Fitr, Eid al-Adha, Muharram, Shab-e-Barat
    Christmas, Easter, Good Friday, New Year's Eve
    Guru Nanak Jayanti, Baisakhi, Lohri, Hola Mohalla
    Republic Day, Independence Day, Gandhi Jayanti, Children's Day
    Pongal, Makar Sankranti, Bihu, Onam, Ugadi, Gudi Padwa
    Buddha Purnima, Mahavir Jayanti, Losar, Navroz
  `, `
    Diwali = Holi : c; Eid al-Fitr = Eid al-Adha : x; Raksha Bandhan = Bhai Dooj : x
    Republic Day = Independence Day : x; Lohri = Makar Sankranti : c; Christmas = Diwali : m
    Pongal = Makar Sankranti : x; Onam = Pongal : c; Ugadi = Gudi Padwa : x; Navratri = Dussehra : c
  `, ['india']),

  s('hindu-festivals', 'Hindu festivals', '🕉️', `
    Diwali, Dhanteras, Govardhan Puja, Bhai Dooj, Narak Chaturdashi
    Navratri, Durga Puja, Dussehra, Kali Puja
    Janmashtami, Ram Navami, Hanuman Jayanti, Maha Shivratri, Ganesh Chaturthi
    Holi, Holika Dahan, Rang Panchami
    Karva Chauth, Teej, Vat Savitri, Chhath Puja
    Makar Sankranti, Pongal, Lohri, Vasant Panchami
    Raksha Bandhan, Nag Panchami, Akshaya Tritiya, Guru Purnima
    Kumbh Mela, Rath Yatra, Kartik Purnima, Ganga Dussehra
  `, `
    Holi = Holika Dahan : x; Janmashtami = Ram Navami : c; Navratri = Durga Puja : x; Dussehra = Diwali : c
    Kumbh Mela = Rath Yatra : c; Maha Shivratri = Ganesh Chaturthi : m; Dhanteras = Akshaya Tritiya : t
    Karva Chauth = Teej : c; Ganga Dussehra = Dussehra : t
  `, ['india', 'nepal']),

  s('nepali-festivals', 'Nepali festivals', '🏔️', `
    Dashain, Tihar, Chhath, Teej
    Ghatasthapana, Fulpati, Maha Ashtami, Vijaya Dashami
    Kag Tihar, Kukur Tihar, Gai Tihar, Laxmi Puja, Govardhan Puja, Bhai Tika
    Indra Jatra, Gai Jatra, Bisket Jatra, Rato Machhindranath Jatra, Ghode Jatra
    !Sonam Lhosar, Tamu Lhosar, Gyalpo Lhosar
    Udhauli, Ubhauli, Sakela
    Maghe Sankranti, Shree Panchami, Fagu Purnima, Maha Shivaratri
    Janai Purnima, Rishi Panchami, Buddha Jayanti, Krishna Janmashtami
    Yomari Punhi, Mha Puja, Asar Pandra, Nag Panchami
  `, `
    Dashain = Tihar : c; Kukur Tihar = Kag Tihar : x; Udhauli = Ubhauli : x; Gai Jatra = Gai Tihar : t
    Indra Jatra = Bisket Jatra : c; Bhai Tika = Laxmi Puja : c; Yomari Punhi = Mha Puja : c
    Teej = Rishi Panchami : c; Fagu Purnima = Shree Panchami : m
  `, ['nepal']),

  s('bengali-festivals', 'Bengali festivals', '🪷', `
    Durga Puja, Kali Puja, Lakshmi Puja, Saraswati Puja, Jagaddhatri Puja, Vishwakarma Puja
    Pohela Boishakh, Nabanna, Poush Sankranti, Poush Mela
    Rath Yatra, Jamai Sasthi, Bhai Phota, Dol Jatra
    Mahalaya, Sindoor Khela, Bijoya Dashami, Shashthi
    Rabindra Jayanti, Nazrul Jayanti, Ekushe February, Kolkata Book Fair
    Charak Puja, Gajan, Park Street Christmas
  `, `
    Durga Puja = Kali Puja : c; Rabindra Jayanti = Nazrul Jayanti : x; Mahalaya = Bijoya Dashami : c
    Pohela Boishakh = Nabanna : c; Saraswati Puja = Lakshmi Puja : c; Bhai Phota = Jamai Sasthi : c
    Charak Puja = Gajan : x; Sindoor Khela = Dol Jatra : t
  `, ['bengal']),

  s('regional-celebrations', 'Regional celebrations', '🎊', `
    Onam, Vishu, Thrissur Pooram
    Jallikattu, Karthigai Deepam, Thaipusam
    Bihu, Hornbill Festival, Wangala
    Garba, Uttarayan, Rann Utsav
    Pushkar Fair, Gangaur, Desert Festival
    Hemis Festival, Saga Dawa, Losar
    Mysuru Dasara, Hampi Utsav, Kambala
    Goa Carnival, Shigmo, Sao Joao
    Chapchar Kut, Ningol Chakouba, Sangai Festival
    Bonalu, Bathukamma, Sammakka Saralamma Jatara
    Magh Mela, Dev Deepawali, Ganga Aarti
    Hola Mohalla, Teeyan, Kila Raipur Sports Festival
  `, `
    Onam = Vishu : c; Bihu = Wangala : c; Pushkar Fair = Rann Utsav : c; Bonalu = Bathukamma : x
    Goa Carnival = Hornbill Festival : m; Jallikattu = Kambala : c; Garba = Uttarayan : c; Dev Deepawali = Ganga Aarti : c
  `, ['india']),

  s('indian-traditions', 'Indian traditions', '🙏', `
    Sangeet, Mehendi, Haldi, Baraat, Vidaai, Pheras, Jaimala
    Namkaran, Mundan, Annaprashan, Griha Pravesh, Janeu
    Namaste, Touching feet, Pranam, Aashirwad
    Aarti, Tilak, Prasad, Puja thali, Havan
    Rangoli, Diya, Toran, Kalash, Marigold garland
    Mangalsutra, Sindoor, Bindi, Bangles, Toe rings, Nose ring
    Nazar battu, Lemon and chillies, Kaala teeka, Black thread
    Shagun envelope, 101 rupees, Gold coin
  `, `
    Haldi = Mehendi : c; Sangeet = Mehendi : c; Baraat = Vidaai : m; Sindoor = Bindi : c; Mangalsutra = Bangles : m
    Rangoli = Diya : m; Aarti = Havan : c; Nazar battu = Lemon and chillies : x; Shagun envelope = 101 rupees : x
    Namkaran = Annaprashan : c
  `, ['india']),

  s('nepali-traditions', 'Nepali traditions', '🎋', `
    Jamara, Dashain tika, Kite flying, Ping
    Deusi, Bhailo, Sel roti, Makhamali mala
    Bratabandha, Pasni, Ihi, Bahra, Janku
    Dhog, Namaste, Khada, Tika
    Dohori, Deuda, Maruni, Lakhe
    Dhaka topi, Daura suruwal, Gunyu cholo, Khukuri, Patuka
    Madal, Sarangi, Damphu, Panche baja
    Shraddha, Swasthani Brata Katha, Kumari Puja, Bhoj
  `, `
    Deusi = Bhailo : x; Dhaka topi = Daura suruwal : c; Madal = Damphu : c; Pasni = Bratabandha : c
    Jamara = Dashain tika : c; Ihi = Bahra : c; Dohori = Deuda : c; Kite flying = Ping : c
  `, ['nepal']),

  s('indian-cities', 'Indian cities', '🏙️', `
    Mumbai, Pune, Nagpur, Nashik
    Delhi, Noida, Gurugram, Ghaziabad, Faridabad
    Kolkata, Siliguri, Durgapur, Howrah
    Bengaluru, Mysuru, Mangaluru, Hubballi
    Chennai, Coimbatore, Madurai, Tiruchirappalli
    Hyderabad, Secunderabad, Warangal, Visakhapatnam, Vijayawada
    Jaipur, Udaipur, Jodhpur, Jaisalmer, Ajmer
    Lucknow, Kanpur, Varanasi, Prayagraj, Agra
    Ahmedabad, Surat, Vadodara, Rajkot
    Chandigarh, Amritsar, Ludhiana, Jalandhar
    Shimla, Manali, Mussoorie, Nainital, Darjeeling, Ooty, Munnar, Gangtok
    Patna, Gaya, Ranchi, Jamshedpur
    Bhopal, Indore, Gwalior, Jabalpur
    Kochi, Thiruvananthapuram, Kozhikode
    Guwahati, Shillong, Imphal, Aizawl
    Panaji, Puducherry, Port Blair
    Bhubaneswar, Cuttack, Puri
  `, `
    Delhi = Mumbai : c; Mumbai = Pune : c; Hyderabad = Secunderabad : x; Bengaluru = Hyderabad : c
    Shimla = Manali : x; Jaipur = Udaipur : c; Noida = Gurugram : x; Varanasi = Prayagraj : c
    Darjeeling = Gangtok : c; Bhubaneswar = Cuttack : x; Ooty = Munnar : c; Kolkata = Howrah : x
  `, ['india']),

  s('nepali-cities', 'Nepali cities', '🏘️', `
    Kathmandu, Lalitpur, Bhaktapur, Kirtipur
    Pokhara, Bandipur, Tansen, Gorkha
    Biratnagar, Dharan, Itahari, Damak, Birtamod
    Birgunj, Janakpur, Hetauda, Bharatpur
    Butwal, Bhairahawa, Lumbini, Tulsipur, Ghorahi
    Nepalgunj, Dhangadhi, Mahendranagar, Birendranagar
    Nagarkot, Dhulikhel, Banepa, Panauti
    Namche Bazaar, Jomsom, Lukla, Manang, Ilam
  `, `
    Kathmandu = Pokhara : c; Lalitpur = Bhaktapur : x; Biratnagar = Birgunj : t; Dharan = Itahari : x
    Nagarkot = Dhulikhel : x; Lumbini = Janakpur : c; Namche Bazaar = Lukla : c; Butwal = Bhairahawa : x
    Nepalgunj = Dhangadhi : c; Jomsom = Manang : x
  `, ['nepal']),

  s('indian-states', 'Indian states', '🗺️', `
    Uttar Pradesh, Bihar, Madhya Pradesh, Uttarakhand, Jharkhand, Chhattisgarh
    Maharashtra, Gujarat, Goa, Rajasthan
    Punjab, Haryana, Himachal Pradesh, Jammu and Kashmir, Ladakh
    Tamil Nadu, Kerala, Karnataka, Andhra Pradesh, Telangana
    West Bengal, Odisha, Assam, Sikkim
    Arunachal Pradesh, Nagaland, Manipur, Mizoram, Meghalaya, Tripura
    Andaman and Nicobar Islands, Lakshadweep, Puducherry, Chandigarh
  `, `
    Andhra Pradesh = Telangana : x; Bihar = Jharkhand : x; Madhya Pradesh = Chhattisgarh : x; Uttar Pradesh = Uttarakhand : x
    Punjab = Haryana : x; Goa = Kerala : c; Andaman and Nicobar Islands = Lakshadweep : x; Assam = Meghalaya : c
    Arunachal Pradesh = Andhra Pradesh : t; Himachal Pradesh = Uttarakhand : c; Manipur = Mizoram : x
  `, ['india']),

  s('indian-languages', 'Languages of South Asia', '🗣️', `
    Hindi, Urdu, Punjabi, Haryanvi, Bhojpuri, Maithili
    Bengali, Odia, Assamese
    Tamil, Malayalam, Telugu, Kannada, Tulu
    Marathi, Gujarati, Konkani, Sindhi
    Nepali, Newari, Tamang, Gurung, Limbu
    Kashmiri, Dogri, Ladakhi
    Sanskrit, Pali, Prakrit
    Manipuri, Mizo, Khasi, Bodo, Santali
    English, Hinglish, Tanglish, Benglish
  `, `
    Hindi = Urdu : x; Bengali = Assamese : x; Tamil = Malayalam : c; Telugu = Kannada : c; Marathi = Konkani : c
    Hindi = Hinglish : f; Bhojpuri = Maithili : x; Sanskrit = Pali : c; Nepali = Hindi : c; Newari = Tamang : c
  `, ['india', 'nepal']),

  s('indian-personalities', 'Famous Indians', '🇮🇳', `
    Mahatma Gandhi, Jawaharlal Nehru, Sardar Vallabhbhai Patel, B. R. Ambedkar, Subhas Chandra Bose, Lal Bahadur Shastri, Indira Gandhi
    Bhagat Singh, Chandrashekhar Azad, Rani Lakshmibai, Mangal Pandey, Sukhdev
    A. P. J. Abdul Kalam, C. V. Raman, Homi Bhabha, Vikram Sarabhai, Srinivasa Ramanujan, Kalpana Chawla
    Rabindranath Tagore, Swami Vivekananda, Ishwar Chandra Vidyasagar, Raja Ram Mohan Roy
    Mother Teresa, Kailash Satyarthi, Amartya Sen
    Chhatrapati Shivaji Maharaj, Maharana Pratap, Akbar, Ashoka, Chandragupta Maurya, Prithviraj Chauhan
    Ratan Tata, J. R. D. Tata, Dhirubhai Ambani, Narayana Murthy, Azim Premji
    Satyajit Ray, Raj Kapoor, Dadasaheb Phalke, Guru Dutt
    Sudha Murty, Arundhati Roy, Chetan Bhagat, Ruskin Bond, R. K. Narayan
    Milkha Singh, Dhyan Chand, P. T. Usha, Kapil Dev
    Aryabhata, Chanakya, Kalidasa, Tulsidas, Kabir
  `, `
    Mahatma Gandhi = Indira Gandhi : t; Bhagat Singh = Chandrashekhar Azad : c; A. P. J. Abdul Kalam = Vikram Sarabhai : c
    Ratan Tata = J. R. D. Tata : x; Rabindranath Tagore = Satyajit Ray : m; Chanakya = Chandragupta Maurya : c
    Chhatrapati Shivaji Maharaj = Maharana Pratap : c; Akbar = Ashoka : c; Ruskin Bond = R. K. Narayan : c
    Tulsidas = Kabir : c; Sudha Murty = Narayana Murthy : c; Swami Vivekananda = Rabindranath Tagore : c
  `, ['india']),

  s('nepali-personalities', 'Famous Nepalis', '🇳🇵', `
    Tenzing Norgay, Pasang Lhamu Sherpa, Kami Rita Sherpa, Nirmal Purja, Apa Sherpa
    Prithvi Narayan Shah, Bhimsen Thapa, Amar Singh Thapa, Balbhadra Kunwar, Bhakti Thapa
    Laxmi Prasad Devkota, Bhanubhakta Acharya, Lekhnath Paudyal, Parijat, Motiram Bhatta
    Narayan Gopal, Aruna Lama, Ambar Gurung, Gopal Yonjan
    Rajesh Hamal, Bhuwan KC, Shiva Shrestha, Karishma Manandhar
    Dayahang Rai, Saugat Malla, Priyanka Karki, Anmol KC, Bipin Karki
    Madan Krishna Shrestha, Hari Bansha Acharya, Sitaram Kattel, Kunjana Ghimire
    Paras Khadka, Rohit Paudel, Gaurika Singh, Bimal Gharti Magar
    Gautam Buddha, Araniko, Sita, King Janak
    Anuradha Koirala, Mahabir Pun, Sanduk Ruit, Govinda KC
    Ani Choying Drolma, Nima Rumba, Sugam Pokharel, Sajjan Raj Vaidya, Swoopna Suman
  `, `
    Rajesh Hamal = Bhuwan KC : c; Madan Krishna Shrestha = Hari Bansha Acharya : x; Sitaram Kattel = Kunjana Ghimire : x
    Laxmi Prasad Devkota = Bhanubhakta Acharya : c; Narayan Gopal = Aruna Lama : c; Kami Rita Sherpa = Apa Sherpa : x
    Nirmal Purja = Tenzing Norgay : c; Dayahang Rai = Saugat Malla : c; Sita = King Janak : c; Paras Khadka = Rohit Paudel : c
  `, ['nepal']),

  s('indian-mythology', 'Indian mythology', '🔱', `
    Ram, Sita, Lakshman, Hanuman, Bharat
    Krishna, Arjun, Bheem, Yudhishthir, Nakul, Sahadev, Draupadi
    Duryodhan, Dushasan, Shakuni, Karna, Bhishma, Dronacharya, Dhritarashtra, Gandhari
    Brahma, Vishnu, Shiva
    Durga, Kali, Lakshmi, Saraswati, Parvati
    Ganesha, Kartikeya, Nandi
    Indra, Agni, Varuna, Surya, Vayu, Yama
    Garuda, Kamdhenu, Airavat, Sheshnag
    Narad Muni, Valmiki, Ved Vyas, Vishwamitra, Durvasa
    Ravan, Kumbhkaran, Meghnad, Vibhishan, Surpanakha
    Ramayana, Mahabharata, Bhagavad Gita, Vedas, Puranas
    Amrit, Sudarshan Chakra, Trishul, Gandiv, Brahmastra
    Ayodhya, Lanka, Hastinapur, Kurukshetra, Dwarka, Mount Kailash
  `, `
    Ram = Krishna : c; Arjun = Karna : c; Bheem = Hanuman : t; Brahma = Vishnu : c; Lakshmi = Saraswati : c
    Durga = Kali : x; Ramayana = Mahabharata : c; Trishul = Sudarshan Chakra : c; Lanka = Ayodhya : c
    Kumbhkaran = Bheem : f; Ravan = Duryodhan : c; Narad Muni = Valmiki : m; Shakuni = Narad Muni : f
  `, ['india', 'nepal']),

  s('desi-pop-culture', 'Desi pop culture', '📻', `
    Bigg Boss, Roadies, Splitsvilla, Khatron Ke Khiladi
    Kaun Banega Crorepati, Indian Idol, Shark Tank India, The Kapil Sharma Show, Koffee with Karan
    Kyunki Saas Bhi Kabhi Bahu Thi, Kasautii Zindagii Kay, Anupamaa, Yeh Rishta Kya Kehlata Hai, Naagin
    CID, Crime Patrol, Savdhaan India, Adaalat
    Shaktimaan, Malgudi Days, Chitrahaar, Byomkesh Bakshi, Surabhi, Mile Sur Mera Tumhara
    Amul girl, Nirma girl, Vicco Turmeric, Fevicol, Hamara Bajaj, Liril girl
    Parle-G, Maggi, Rasna, Pulse candy, Frooti
    IPL, World Cup final, India vs Pakistan, Super over
    Doordarshan, Vividh Bharati, Akashvani, Binaca Geetmala
  `, `
    Bigg Boss = Splitsvilla : c; Kaun Banega Crorepati = Shark Tank India : m; CID = Crime Patrol : c
    Amul girl = Nirma girl : c; Parle-G = Maggi : m; Doordarshan = Akashvani : c; Anupamaa = Naagin : f
    Roadies = Khatron Ke Khiladi : c; Shaktimaan = Malgudi Days : c
  `, ['india']),

  s('college-culture', 'College culture', '🎓', `
    Mass bunk, Proxy attendance, Backbencher, Attendance shortage
    Canteen, Chai tapri, Hostel mess, Maggi point
    Fresher's party, Farewell, Cultural fest, Tech fest
    Viva, Practical exam, Internal assessment, Backlog, ATKT, Supplementary exam
    Placement season, Internship, Campus interview, Group discussion, Resume
    Ragging, Senior, Junior, Batchmate, Roommate
    Hostel warden, HOD, Principal, Lab assistant
    All-nighter, Group study, Notes xerox, PYQs
    Class representative, Student council, Fest committee
    Library card, ID card, Bus pass, Hall ticket
  `, `
    Proxy attendance = Mass bunk : c; Fresher's party = Farewell : c; Viva = Practical exam : c; Backlog = ATKT : x
    Canteen = Hostel mess : c; Senior = Junior : c; Internship = Placement season : c; Notes xerox = PYQs : c
    Hall ticket = ID card : c; HOD = Principal : c; Backbencher = Class representative : f
  `, ['india', 'nepal']),

  s('desi-household', 'Desi household', '🏠', `
    Pressure cooker, Steel tiffin, Tupperware, Steel tumbler, Thali
    !Ice cream tub full of dal, Biscuit tin full of sewing kit, Plastic bag of plastic bags, Saved gift wrap
    Flying chappal, Mummy's glare, Silent treatment, Ghar pe baat karenge
    Remote in plastic cover, Sofa cover, TV cover, Fridge magnets, Showcase crockery
    Sharma ji ka beta, Relatives' questions, Report card day, Parent-teacher meeting
    Inverter, Water tanker, Motor pump, Power cut, Geyser
    Haldi doodh, Kadha, Vicks VapoRub, Zandu Balm, Hajmola, Hot water bottle
    Afternoon nap, Sunday cleaning, Diwali cleaning, Pickle drying on the terrace
    Neighbour aunty, Kitty party, Family WhatsApp group, Good morning messages, Forwarded videos
    Pooja room, Guest room, Balcony clothesline, Terrace, Store room
  `, `
    Haldi doodh = Kadha : c; Vicks VapoRub = Zandu Balm : x; Sharma ji ka beta = Relatives' questions : c
    Pressure cooker = Steel tiffin : m; Power cut = Inverter : c; Neighbour aunty = Kitty party : c
    Flying chappal = Ghar pe baat karenge : c; Good morning messages = Forwarded videos : x
  `, ['india', 'nepal']),
])
