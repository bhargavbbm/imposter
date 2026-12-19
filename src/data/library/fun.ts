import { category } from './dsl'

export default category('fun', 'Fun & internet', '😂', 'Memes, slang, gaming, odd objects and wordplay', (s) => [
  s('internet', 'Internet culture', '🌐', `
    Influencer, YouTuber, Streamer, Content creator, Vlogger, Podcaster
    Meme, GIF, Emoji, Sticker, Reaction video
    Hashtag, Trending, Viral, Going live, Algorithm
    Like, Comment, Share, Subscribe, Follow, Unfollow
    Troll, Hater, Fanboy, Stan, Simp
    Clickbait, Spam, Fake news, Scam call
    DM, Story, Reel, Post, Status, Shorts
    Ghosting, Seen-zone, Left on read, Blue ticks
    Selfie, Filter, Photo dump, Aesthetic
    Unboxing, Mukbang, ASMR, Haul, Prank video, Challenge video
    FOMO, YOLO, Vibe, Rizz, Slay, Lowkey, Cringe, Sus
    Doomscrolling, Screen time, Digital detox, Brain rot
    Instagram, TikTok, Snapchat, Threads
    Facebook, X (Twitter), Reddit, Quora
    WhatsApp, Telegram, Discord, Signal
  `, `
    YouTuber = Influencer : c; Meme = GIF : c; Reel = Story : c; Reel = Shorts : x; Troll = Hater : x; Stan = Simp : c
    Ghosting = Left on read : c; Seen-zone = Left on read : x; Unboxing = Haul : x; ASMR = Mukbang : c; FOMO = YOLO : c
    Instagram = TikTok : c; WhatsApp = Telegram : x; Clickbait = Fake news : c; Doomscrolling = Brain rot : c; Rizz = Slay : c
  `),

  s('memes', 'Memes', '🐸', `
    Distracted boyfriend, Drake hotline bling, Woman yelling at cat, Two buttons, Change my mind, Expanding brain
    Rickroll, Nyan Cat, Grumpy Cat, Doge, Trollface, Keyboard Cat
    Binod, Rasode mein kaun tha, Moye moye, Bahut hard, Pawri ho rahi hai, Ek number
    Jethalal, Baburao, Majnu Bhai, Uday Shetty, Circuit, Chatur
    Ohio, Skibidi toilet, Sigma, Gigachad, NPC, Main character
    This is fine, Stonks, Surprised Pikachu, Hide the Pain Harold, Success Kid, Bad Luck Brian
    Harlem Shake, Ice Bucket Challenge, Gangnam Style, Mannequin Challenge, Dalgona coffee
    Sad hamster, Chill guy, Vibing cat, Coffin dance, Bernie mittens
  `, `
    Doge = Grumpy Cat : c; Jethalal = Baburao : c; Majnu Bhai = Uday Shetty : x; Skibidi toilet = Ohio : c; Stonks = This is fine : c
    Gangnam Style = Harlem Shake : c; Sigma = Gigachad : x; Binod = Moye moye : c; Coffin dance = Rickroll : m
    Distracted boyfriend = Two buttons : c; Sad hamster = Chill guy : c
  `),

  s('gaming', 'Gaming slang', '🕹️', `
    Noob, Pro, Tryhard, Casual, Sweat
    Boss fight, Final boss, Mini boss, Level up, Side quest
    Respawn, Checkpoint, Save point, Game over, Extra life
    Headshot, Camper, Sniper, Spawn kill, Clutch
    Loot box, Battle pass, Skin, Microtransaction
    Lag, Ping, FPS, Frame drop, Rage quit
    Easter egg, Speedrun, Glitch, Cheat code, Mod
    GG, AFK, Buff, Nerf
    Controller, Joystick, Gaming mouse, Gaming chair, RGB lights
    Esports, Tournament, Leaderboard, Ranked match
    Open world, Battle royale, MMORPG, Platformer, Roguelike
    Health bar, Mana, XP, Power-up, Inventory
  `, `
    Noob = Pro : c; Respawn = Checkpoint : c; Lag = Ping : c; Buff = Nerf : x; Easter egg = Cheat code : c; Health bar = Mana : c
    Loot box = Battle pass : c; Camper = Sniper : c; Rage quit = Game over : t; Battle royale = Open world : c; Controller = Joystick : x
    Final boss = Boss fight : x; GG = AFK : m; Easter egg = Chocolate egg : f
  `),

  s('random', 'Random objects', '🧸', `
    Rubber duck, Paper clip, Safety pin, Rubber band, Thumbtack
    Bubble wrap, Cardboard box, Packing tape, Styrofoam
    Umbrella, Gumboots, Raincoat
    Traffic cone, Fire hydrant, Lamp post, Post box
    Fidget spinner, Yo-yo, Slinky, Stress ball, Rubik's cube
    Toilet paper, Tissue, Wet wipes, Napkin
    Keychain, Fridge magnet, Bookmark, Sticky note
    Snow globe, Music box, Lava lamp, Disco ball
    Hourglass, Sundial, Stopwatch, Alarm clock
    Ladder, Rope, Chain, Hook
    Balloon, Party popper, Confetti, Birthday candle
    Mousetrap, Fly swatter, Mosquito bat, Mosquito coil, Mosquito net
    Doorstop, Coaster, Paperweight, Bottle opener
    Wheelbarrow, Watering can, Shovel, Rake
    Magnifying glass, Binoculars, Periscope, Kaleidoscope
  `, `
    Paper clip = Safety pin : c; Yo-yo = Fidget spinner : c; Toilet paper = Tissue : x; Bookmark = Sticky note : c
    Snow globe = Music box : c; Mosquito bat = Fly swatter : x; Mosquito coil = Mosquito net : c; Coaster = Paperweight : c
    Magnifying glass = Binoculars : c; Disco ball = Lava lamp : c; Traffic cone = Ice cream cone : f
    Hourglass = Stopwatch : c
  `),

  s('abstract', 'Abstract ideas', '💭', `
    Love, Crush, Affection, Infatuation
    Hate, Anger, Rage, Revenge
    Jealousy, Envy, Insecurity
    Happiness, Joy, Peace, Contentment
    Sadness, Loneliness, Nostalgia, Regret, Heartbreak
    Fear, Anxiety, Panic, Dread
    Freedom, Justice, Equality, Truth, Honesty
    Destiny, Fate, Luck, Karma, Chance
    Time, Infinity, Eternity, Moment
    Hope, Faith, Trust, Belief
    Success, Failure, Ambition, Motivation, Discipline
    Friendship, Loyalty, Betrayal, Forgiveness
    Wisdom, Knowledge, Intelligence, Creativity, Imagination
    Beauty, Chaos, Silence, Balance
    Courage, Confidence, Ego, Pride, Humility
  `, `
    Jealousy = Envy : x; Destiny = Fate : x; Luck = Karma : c; Hope = Faith : c; Success = Failure : c; Loyalty = Betrayal : c
    Wisdom = Knowledge : x; Courage = Confidence : c; Silence = Peace : c; Nostalgia = Regret : c; Fear = Anxiety : x
    Time = Money : t; Ego = Pride : x; Love = Crush : c; Imagination = Creativity : x; Chaos = Balance : h
  `),

  s('vocabulary', 'Difficult vocabulary', '🧐', `
    !Ephemeral, Transient, Fleeting, Evanescent
    !Ubiquitous, Omnipresent, Pervasive
    Serendipity, Coincidence, Fluke
    Benevolent, Altruistic, Magnanimous, Philanthropic
    Malevolent, Malicious, Nefarious, Sinister
    Eloquent, Articulate, Verbose, Loquacious
    Lethargic, Sluggish, Languid, Indolent
    Ambiguous, Vague, Equivocal, Cryptic
    Pragmatic, Practical, Utilitarian
    Meticulous, Fastidious, Pedantic, Scrupulous
    Cacophony, Euphony, Dissonance
    Melancholy, Ennui, Wistful
    Obfuscate, Elucidate, Clarify
    Quixotic, Idealistic, Utopian, Visionary
    Sycophant, Flatterer, Yes-man
    Juxtaposition, Paradox, Oxymoron
    Procrastinate, Dawdle, Defer
    Euphoria, Elation, Bliss
    Petrichor, Sonder, Hiraeth, Saudade
  `, `
    Ephemeral = Transient : x; Benevolent = Malevolent : t; Eloquent = Verbose : c; Ambiguous = Cryptic : c; Cacophony = Euphony : t
    Obfuscate = Elucidate : t; Juxtaposition = Paradox : h; Procrastinate = Dawdle : x; Sycophant = Yes-man : x; Euphoria = Bliss : x
    Pragmatic = Practical : x; Meticulous = Pedantic : h; Melancholy = Ennui : h; Ubiquitous = Omnipresent : h; Serendipity = Fluke : h
    Paradox = Oxymoron : h; Quixotic = Idealistic : h; Hiraeth = Nostalgia : h
  `, ['hard']),

  s('funny-words', 'Funny & unusual words', '🤪', `
    !Gobbledygook, Gibberish, Mumbo jumbo
    Hocus pocus, Abracadabra, Alakazam
    !Hullabaloo, Brouhaha, Kerfuffle, Hubbub, Rigmarole
    Bamboozle, Hoodwink, Flabbergasted, Discombobulated
    Lollygag, Dillydally, Shilly-shally
    Wishy-washy, Hanky-panky, Higgledy-piggledy, Topsy-turvy, Helter-skelter
    Nincompoop, Numbskull, Doofus, Ninny, Dingbat
    Pumpernickel, Kumquat, Rutabaga, Gooseberry
    Bumfuzzle, Cattywampus, Collywobbles
    Skedaddle, Vamoose, Scram, Absquatulate
    Hiccup, Burp, Sneeze
    Wonky, Squishy, Wobbly, Jiggly, Bouncy
    Jugaad, Jhakaas, Bindaas, Bakwaas, Fundaa, Timepass
    Lafda, Jhamela, Panga, Bawaal
    Daami, Babaal, Ekdam, Jhyaure
  `, `
    Gibberish = Gobbledygook : x; Hullabaloo = Kerfuffle : x; Bamboozle = Hoodwink : x; Lollygag = Dillydally : x
    Topsy-turvy = Helter-skelter : c; Nincompoop = Numbskull : x; Skedaddle = Vamoose : x; Hiccup = Burp : c
    Lafda = Bawaal : x; Daami = Babaal : x; Abracadabra = Hocus pocus : x; Wonky = Wobbly : x; Jugaad = Timepass : f
    Bindaas = Jhakaas : x; Flabbergasted = Discombobulated : c
  `),

  s('kids', 'Kids’ words', '🧒', `
    Ball, Bat, Kite, Doll, Teddy bear, Toy car
    Mummy, Papa, Dadi, Nani, Bhaiya, Didi
    Red, Pink, Purple; Blue, Green, Sky blue; Yellow, Golden, Brown; Black, White, Grey
    Circle, Square, Triangle, Rectangle, Oval, Heart
    Sun, Moon, Star, Cloud, Rainbow
    Cat, Dog, Puppy, Kitten
    Cow, Goat, Sheep, Pig, Horse
    Lion, Tiger, Elephant, Monkey, Giraffe
    Apple, Banana, Mango, Grapes, Orange
    Hand, Foot, Nose, Ear, Eye, Mouth, Teeth, Hair
    Swing, Slide, See-saw, Sandpit, Merry-go-round
    Chocolate, Candy, Lollipop, Toffee, Jelly
    Car, Bus, Train, Aeroplane, Boat, Bicycle
    Hide and seek, Chor police, Musical chairs, Hopscotch, Statue
    Ludo, Snakes and ladders, Uno, Jigsaw puzzle
  `, `
    Cat = Dog : c; Sun = Moon : c; Swing = Slide : c; Ludo = Snakes and ladders : x; Hide and seek = Chor police : c
    Circle = Oval : x; Square = Rectangle : x; Hand = Foot : c; Mummy = Papa : c; Dadi = Nani : x; Bhaiya = Didi : c
    Puppy = Kitten : c; Lollipop = Toffee : c; Teddy bear = Doll : c; Car = Bus : c
  `, ['kids']),

  s('party', 'Adult party words', '🍸', `
    Beer, Wine, Whisky, Vodka, Rum, Tequila, Gin
    Mojito, Margarita, Piña colada, Long Island iced tea, Cocktail, Mocktail
    Hangover, Headache, Morning after
    Crush, Ex, Situationship, Rebound, Blind date, Talking stage
    Breakup, Patch-up, Red flag, Green flag, Ick
    Dating app, Tinder, Bumble, Hinge, Swipe right, Super like
    Bachelor party, Bachelorette, Office party, House party, After-party
    DJ, Dance floor, Bouncer, VIP section, Cover charge
    Karaoke night, Truth or dare, Never have I ever, Beer pong, Spin the bottle
    Salary day, EMI, Rent, Credit card bill, Tax season
    Midlife crisis, Quarter-life crisis, Existential crisis
    Office gossip, Appraisal, Monday blues, Notice period, Resignation letter
    Wedding season, Matrimonial ad, Rishta aunty, Biodata
    Nightclub, Pub, Lounge, Bar, Rooftop café
  `, `
    Beer = Wine : c; Vodka = Gin : x; Whisky = Rum : c; Tequila = Vodka : c; Mocktail = Cocktail : x; Crush = Ex : c
    Situationship = Talking stage : x; Red flag = Green flag : x; Tinder = Bumble : x; Truth or dare = Never have I ever : c
    Bachelor party = Bachelorette : x; Salary day = EMI : c; Pub = Bar : x; Midlife crisis = Quarter-life crisis : x
    Breakup = Patch-up : c; Hangover = Monday blues : f; Rishta aunty = Biodata : c; Appraisal = Notice period : t
  `, ['adult']),
])
