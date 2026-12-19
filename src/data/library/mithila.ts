import { category } from './dsl'

/**
 * Mithila: the Maithili-speaking region of north Bihar (India) and Madhesh and Koshi provinces (Nepal).
 * Pairs here are chosen to be close in meaning but still tellable apart, so Undercover rounds stay tense:
 * no plain synonyms (Phagua and Holi are the same festival, so they never pair).
 */
export default category('mithila', 'Mithila', '🐟', 'Maithili festivals, food, weddings, art, places and people in India and Nepal', (s) => [
  s('festivals', 'Mithila festivals', '🪔', `
    Chhath, Chaurchan, Kartik Purnima
    Madhushravani, Kojagara
    Sama-Chakeva, Bhardutiya, Karma-Dharma, Raksha Bandhan
    Jur Sital, Satuain, Makar Sankranti
    Vivah Panchami, Janaki Navami, Ram Navami
    Jitiya, Barsait, Teej
    Durga Puja, Kali Puja, Saraswati Puja, Lakshmi Puja
    Sukhrati, Govardhan Puja, Chitragupta Puja
    Phagua, Holika Dahan
  `, `
    Madhushravani = Kojagara : c; Sama-Chakeva = Bhardutiya : c; Karma-Dharma = Bhardutiya : c; Sama-Chakeva = Raksha Bandhan : c
    Jitiya = Barsait : c; Barsait = Teej : c; Chhath = Chaurchan : c; Chaurchan = Kojagara : c
    Vivah Panchami = Janaki Navami : c; Janaki Navami = Ram Navami : c; Jur Sital = Satuain : c; Jur Sital = Makar Sankranti : c
    Durga Puja = Kali Puja : c; Saraswati Puja = Lakshmi Puja : c; Chitragupta Puja = Govardhan Puja : c
    Chaurchan = Ganesh Chaturthi : t; Kojagara = Karva Chauth : t
  `, ['india', 'nepal']),

  s('food', 'Maithili food', '🍚', `
    Makhana kheer, Rasiyao, Kheer
    Thekua, Kasar, Pua, Malpua
    Perukiya, Anarsa, Khaja, Balushahi
    Tilkut, Tilwa, Lai
    Dahi-chura, Chura, Murhi, Bhuja
    Bagiya, Pitha
    Machh jhor, Machh bhaja, Rohu
    Tilkor tarua, Baigan tarua, Pakora
    Kadhi-bari, Dal-bhat, Aloo bhujia, Ghughni
    Litti-chokha, Sattu, Dalpuri, Sattu paratha
    Paan, Makhana, Supari
  `, `
    Thekua = Kasar : c; Malpua = Pua : c; Perukiya = Anarsa : c; Anarsa = Khaja : c; Khaja = Balushahi : c
    Tilkut = Tilwa : c; Tilwa = Lai : c; Chura = Murhi : c; Bagiya = Pitha : c; Makhana kheer = Rasiyao : c
    Machh jhor = Machh bhaja : c; Rohu = Hilsa : c; Tilkor tarua = Pakora : c; Tilkor tarua = Baigan tarua : c
    Kadhi-bari = Dal-bhat : c; Litti-chokha = Sattu paratha : c; Dalpuri = Kachori : c; Ghughni = Chhole : c; Paan = Supari : c
    Makhana = Popcorn : f; Thekua = Cookie : f
  `, ['india', 'nepal']),

  s('traditions', 'Mithila traditions', '💍', `
    Kohbar, Aripan
    Sindoordaan, Kanyadaan, Jaymala, Parichhan
    Matkor, Haldi, Ubtan
    Chaturthi, Duragaman, Bidai
    Saurath Sabha, Panji, Siddhant
    Paag, Maur, Dhoti
    Pauti, Lahthi, Tikuli, Sindoor
    Upanayan, Mundan, Annaprashan, Chhathiyar
    Sohar, Samdaun, Jhumar, Nachari, Maheshvani
    Jat-Jatin, Jhijhiya, Domkach, Kirtaniya
    Tirhuta, Devanagari
  `, `
    Kohbar = Aripan : c; Sindoordaan = Kanyadaan : c; Jaymala = Parichhan : c; Matkor = Haldi : c; Haldi = Ubtan : c
    Chaturthi = Duragaman : c; Duragaman = Bidai : c; Saurath Sabha = Panji : c; Paag = Maur : c; Paag = Pagdi : c
    Tikuli = Sindoor : c; Pauti = Lahthi : c; Upanayan = Mundan : c; Chhathiyar = Annaprashan : c
    Sohar = Samdaun : c; Nachari = Maheshvani : x; Jat-Jatin = Domkach : c; Jhijhiya = Garba : c; Jhijhiya = Jhumar : c
    Tirhuta = Devanagari : c; Tirhuta = Bengali script : c
  `, ['india', 'nepal']),

  s('art', 'Mithila art and craft', '🎨', `
    Madhubani painting, Warli painting, Pattachitra, Gond art, Kalighat painting
    Bharni, Kachni, Tantrik, Godna
    Aripan, Rangoli, Alpana, Kolam
    Sikki craft, Moonj craft, Bamboo craft
    Sujni, Kantha, Khatwa, Phulkari
    Paper mache, Terracotta, Tikuli art
    Fish, Turtle, Lotus, Bamboo, Parrot, Peacock
    Sita Devi, Ganga Devi, Jagdamba Devi, Mahasundari Devi, Baua Devi, Dulari Devi, Godawari Dutta
    Jitwarpur, Ranti
  `, `
    Bharni = Kachni : c; Tantrik = Godna : c; Godna = Tattoo : c; Aripan = Rangoli : c; Aripan = Alpana : c; Alpana = Kolam : c
    Sikki craft = Moonj craft : c; Sujni = Kantha : c; Khatwa = Phulkari : c; Madhubani painting = Warli painting : c
    Pattachitra = Kalighat painting : c; Gond art = Warli painting : c; Paper mache = Terracotta : c
    Fish = Turtle : c; Lotus = Bamboo : c; Parrot = Peacock : c
    Sita Devi = Ganga Devi : c; Baua Devi = Dulari Devi : c; Jagdamba Devi = Mahasundari Devi : c; Jitwarpur = Ranti : c
  `, ['india', 'nepal']),

  s('places', 'Mithila places', '🛕', `
    Darbhanga, Madhubani, Samastipur, Sitamarhi, Muzaffarpur
    Saharsa, Supaul, Madhepura, Purnia, Katihar, Araria
    Begusarai, Khagaria
    Janakpur, Jaleshwar, Malangwa, Siraha, Rajbiraj, Lahan
    Biratnagar, Inaruwa
    Janaki Mandir, Ram Mandir, Vivah Mandap
    Dhanush Sagar, Gangasagar
    Navlakha Palace, Lakshmeshwar Vilas Palace, Anand Bagh Palace
    Ugna Mahadev, Kapileshwar Sthan, Kusheshwar Asthan, Singheshwar Sthan
    Uchchaith Bhagwati, Shyama Mai Temple
    Punaura Dham, Phulhar, Ahilya Asthan, Dhanushadham
    Kosi, Kamla, Bagmati, Gandak, Balan, Lakhandei
    Mithila, Tirhut, Videha
  `, `
    Darbhanga = Madhubani : c; Samastipur = Darbhanga : c; Saharsa = Supaul : c; Purnia = Katihar : c; Begusarai = Khagaria : c
    Sitamarhi = Janakpur : c; Rajbiraj = Lahan : c; Siraha = Rajbiraj : c; Jaleshwar = Malangwa : c; Biratnagar = Inaruwa : c
    Janaki Mandir = Ram Mandir : c; Vivah Mandap = Janaki Mandir : c; Dhanush Sagar = Gangasagar : x; Punaura Dham = Janaki Mandir : c
    Navlakha Palace = Lakshmeshwar Vilas Palace : c; Ugna Mahadev = Kapileshwar Sthan : c; Kusheshwar Asthan = Singheshwar Sthan : c
    Uchchaith Bhagwati = Shyama Mai Temple : c; Phulhar = Ahilya Asthan : c; Kosi = Kamla : c; Bagmati = Gandak : c; Balan = Kamla : c
    Janakpur = Darbhanga : c; Madhubani = Madhepura : t
  `, ['india', 'nepal']),

  s('people', 'Mithila people and legends', '📜', `
    Janak, Sita, Urmila, Sunayana
    Yajnavalkya, Ashtavakra, Gargi, Maitreyi, Gautam Rishi, Ahalya
    Mandan Mishra, Ubhaya Bharati, Vachaspati Mishra, Udayanacharya, Gangesh Upadhyay, Ayachi Mishra, Shankar Mishra
    Vidyapati, Jyotirishwar Thakur, Chanda Jha, Harimohan Jha, Nagarjun, Rajkamal Chaudhary
    Gonu Jha, Salhesh, Dina-Bhadri, Ugna
    Sharda Sinha, Maithili Thakur, Udit Narayan
    Kameshwar Singh, Lakshmeshwar Singh
  `, `
    Sita = Urmila : c; Gargi = Maitreyi : c; Yajnavalkya = Ashtavakra : c; Gautam Rishi = Ahalya : c
    Mandan Mishra = Ubhaya Bharati : c; Vachaspati Mishra = Udayanacharya : c; Gangesh Upadhyay = Vachaspati Mishra : c
    Ayachi Mishra = Shankar Mishra : c; Vidyapati = Jyotirishwar Thakur : c; Vidyapati = Chanda Jha : c; Harimohan Jha = Nagarjun : c
    Nagarjun = Rajkamal Chaudhary : c; Gonu Jha = Birbal : c; Gonu Jha = Tenali Raman : c; Salhesh = Dina-Bhadri : c; Ugna = Vidyapati : c
    Sharda Sinha = Maithili Thakur : c; Udit Narayan = Sharda Sinha : c; Kameshwar Singh = Lakshmeshwar Singh : c; Janak = Sunayana : c
  `, ['india', 'nepal']),
])
