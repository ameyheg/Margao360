"use strict";

// Short notes shown under the 3D view. Edit the text here.
// title: heading · text: the story · hint: how to use this view (optional)
window.MargaoStories = {
  // Names shown by the float buttons, in parade order.
  floats: {
    carnival: ["King Momo", "Fishers of Goa, with Kunbi dancers", "Life beneath the tide", "Mando and music", "The dancing peacock", "Cashew harvest", "Balcão de Goa", "Old trades of Goa", "Road safety"],
    shigmo: ["Hanuman", "Krishna", "Ganapati, with Kunbi dancers", "Shiva", "Vishnu on Garuda, with the women's troupe", "Matsya", "Durga", "Narsimha and Hiranyakashipu", "Ram and Ravana"],
    narkasur: ["Narakasura", "The Shield Bearer", "Lord of Pragjyotisha", "The Last Stand", "The Serpent King", "The Ashen Giant", "The Fire Crown"]
  },
  festival: {
    everyday: {
      title: "An ordinary afternoon",
      text: "Pilots wait by their motorcycles, shoppers stroll through the arcades and old friends share a bench. Pick a festival and watch the same streets change."
    },
    carnival: {
      title: "Carnival · before Lent",
      text: "Carnival is the last burst of fun before Lent, the Christian season of fasting. It came to Goa with the Portuguese in the 1700s. Today King Momo leads the floats with one royal order: eat, drink and make merry.",
      hint: "See the Kunbi dancers at float 2. At float 8, watch the toddy tapper climb his palm."
    },
    shigmo: {
      title: "Shigmo · spring",
      text: "Goa's great spring festival falls around March. Romtamel are the troupes who march in bright costumes to the beat of drums. Behind them come floats that act out stories from Hindu mythology.",
      hint: "The Romtamel troupe leads float 1. Kunbi dancers perform at float 3."
    },
    narkasur: {
      title: "Narkasur · the night before Diwali",
      text: "Neighbourhoods build giant figures of the demon king Narakasura, show them off all night and burn them before dawn. It marks Krishna's victory over him, and the start of Diwali.",
      hint: "The line stops at viewing points for the Vadh. Krishna fights with a sword to the drums, then slays Narkasur with an arrow at float 1 and with the Sudarshan Chakra at float 4."
    },
    lanterns: {
      title: "Akash Kandeel · Diwali",
      text: "These are the paper lanterns that Goans hang outside their homes for Diwali. Here they glow over the stalls beside SBI."
    },
    ganesh: {
      title: "Ganesh Chaturthi · Chavath",
      text: "Goans call it Chavath, and it brings families back to their ancestral homes. Look above the idol for the matoli, a wooden frame hung with local fruit, vegetables, leaves and wild flowers."
    },
    visarjan: {
      title: "Visarjan · the farewell",
      text: "When the celebration ends, Ganpati is carried out and immersed in water. Many Goan families say goodbye after a day and a half. Others wait five days, seven or longer."
    },
    christmas: {
      title: "Christmas",
      text: "Stars hang over the shopfronts below Grace Church, and Santa has set up outside Grace Optics with a sack of gifts.",
      hint: "Tap Santa and he waves back."
    }
  },
  place: {
    gate: {
      title: "The garden gate",
      text: "You're standing inside Municipal Garden. The brick-red building across the crossing is the Municipal Council, opened in 1905.",
      hint: "Walk with the arrows, or W A S D on a keyboard. Drag to look around."
    },
    street: {
      title: "The heart of Margao",
      text: "The Council stands at one end of the garden and the Post Office at the other. SBI and Fatima School are on one side, Grace Church and the shops on the other."
    },
    plan: {
      title: "Seen from straight above",
      text: "North is at the top. The square follows mapped roads and footprints."
    },
    council: {
      title: "Municipal Council · 1905",
      text: "The foundation stone was laid in 1902 and the building opened on 30 April 1905. It was built by Caetano Camilo da Silva of Orlim. In Portuguese times this was the seat of the Câmara Municipal de Salcete, which ran the whole taluka."
    },
    grace: {
      title: "Our Lady of Grace Church",
      text: "It began in 1812 as a chapel for Portuguese soldiers and became a parish in 1959. The first Mass in this modern church was held in 1975. The mosaics by the entrance are the work of Bianca Menezes of Verna."
    },
    steps: {
      title: "The 28 steps",
      text: "The way up to Grace Church starts between the shops of Grace Estate: through the arch, then 28 steps to the church courtyard."
    },
    school: {
      title: "Fatima Convent High School",
      text: "Look between the yellow photocopy stall and the mobile shop. Gate 1 frames the steps to Fatima Convent. Above the letters on the porch, a small cross hangs from a heart."
    },
    fatimaside: {
      title: "Fatima Gate 2",
      text: "Look for the small gate beside the projecting sunshade. The arched windows face the playground around the corner."
    },
    fatimacourt: {
      title: "Fatima Gate 3",
      text: "From Gate 3 on Rua Miguel de Loyola Furtado, look across the playing court to the taller classrooms. The paired windows are shaded by narrow awnings. Look left for the arched windows and the circular mural."
    },
    fatimainside: {
      title: "Fatima courtyard",
      text: "Look to the right of the circular mural. An outdoor staircase crosses the arched windows where the older wing meets the taller classrooms."
    },
    fatimaplay: {
      title: "Fatima playground",
      text: "Beyond the conifer and the two slides, notice how the end block projects into the court. Its narrow windows sit high above the floor."
    },
    avenue: {title:"Municipality to SBI",text:"Follow Abade Faria Road from the rounded balcony of Longuinhos past Caro Center and the shop verandas to the State Bank.",hint:"Compare in Street View or choose another stop along Abade Faria Road."},
    longuinhos: {title:"Longuinhos corner",text:"White columns and a curved mint-green veranda wrap the restaurant around the corner of Luis Miranda Road. The awning turns towards the Municipal Council.",hint:"Compare in Street View or choose another stop along Abade Faria Road."},
    penguim: {title:"Optica to Penguim",text:"The optician, dry cleaner and vegetarian restaurant share a shaded arcade. A narrow covered stair marks the break before Caro Center.",hint:"Compare in Street View or choose another stop along Abade Faria Road."},
    carocenter: {title:"Caro Center",text:"Time Square and Time Collection flank a recessed HDFC Bank entrance. The twin gables above the glazed upper floors make the building easy to spot from the garden.",hint:"Compare in Street View or choose another stop along Abade Faria Road."},
    bharne: {title:"Bharne and Style Your Home",text:"Across the narrow passage from Caro Center, the two projecting balconies frame a smaller terrace with potted plants. Bharne and Style Your Home face the parking bays.",hint:"Compare in Street View or choose another stop along Abade Faria Road."},
    costapereira: {title:"Costa Pereira Mansion",text:"Look above Jockey and the central shutters for the blue and coral balconies, the institute signs and Noor Optics. A separate stair tower marks the entrance.",hint:"Compare in Street View or choose another stop along Abade Faria Road."},
    pimenta: {title:"Pereira Pimenta to SBI",text:"The red lettering at D. N. Hemmady & Co. leads past a wine counter to Pereira Pimenta. Look for the narrow SBI side entrance just beyond the building.",hint:"Compare in Street View or choose another stop along Abade Faria Road."},
    collectorate: {title:"Old Collectorate",text:"Across Padre Miranda Road, two round bays break the line of the Old Collectorate balconies. Look for the arch windows above the four open parking bays.",hint:"Compare in Street View or choose another stop along Padre Miranda Road."},
    officegate: {title:"Collectorate entrance",text:"A sloping driveway leads to the covered parking area. Look up for the agriculture office signs above the arches.",hint:"Compare in Street View or choose another stop along Padre Miranda Road."},
    mabaisteps: {title:"Steps beside Choko Hub",text:"Beside Choko Hub, take five short steps up to the landing. The wider stone staircase continues uphill in the shade.",hint:"Compare in Street View or choose another stop along Padre Miranda Road."},
    officecorner: {title:"Mabai to the Old Collectorate",text:"The Mabai arcade ends at the steps. From here the scooter stand and the long raised forecourt lead towards the Post Office corner.",hint:"Compare in Street View or choose another stop along Padre Miranda Road."},
    kamat: {title:"Kamat Hotel",text:"Look across the junction for the red columns and the Kamat Hotel sign. The pavement curves round the corner opposite the Grace Estate shops.",hint:"Compare in Street View or choose another stop along Padre Miranda Road."},
    kamatdoor: {title:"Kamat entrance",text:"The entrance sits back in the shade, beneath two white signboards. Follow the patterned pavement past the passengers waiting by the kerb.",hint:"Compare in Street View or choose another stop along Padre Miranda Road."},
    busstop: {title:"Kamat bus stop",text:"Local buses pull up along the edge of the tiled pavement. A long balcony runs above the waiting area beside the hotel.",hint:"Compare in Street View or choose another stop along Padre Miranda Road."},
    comunidade: {title:"Salcete Comunidade",text:"At the bend beyond the buses, look between the two balconies. Three tall openings frame a patterned screen above the steps.",hint:"Compare the entrance with the January 2026 Street View."},
    rosgaddo: {title:"The ros omelette gaddo",text:"After five, a cart lights up across from the Old Bus Stand. The omelette goes under hot ros, onion and lime go on top, and the pav does the rest. By midnight he has gone home.",hint:"Take a Free walk in the evening and step up to the cart for a plate."},
    snows: {title:"Snows Goodies Corner",text:"Next to the bakery, iron gates close off a side stair up to Our Lady of Grace Church. Vaz Enterprises, Kreativ Solutions and Food Centre follow along the pavement.",hint:"Compare in Street View, then look up at the church terrace above the shops."},
    kamatroad: {title:"Padre Miranda Road buses",text:"Look north along the line of local buses towards the hotel and the turn into Isidorio Baptista Road.",hint:"Compare in Street View or choose another stop along Padre Miranda Road."},
    petrolrow: {title:"SBI to Post Office",text:"Travel past the garden towards the Post Office. Look for three separate canopies along the western side of the road.",hint:"Compare in Street View or explore the neighbouring shopfronts."},
    bharat: {title:"Bharat Petroleum near SBI",text:"The blue and yellow canopy stands beyond the turning towards Fatima. A line of planters separates the two entrances.",hint:"Compare in Street View or explore the neighbouring shopfronts."},
    clubhp: {title:"HP petrol pump",text:"The HP pumps stand between two Bharat Petroleum outlets. Find the air kiosk at the edge of the forecourt.",hint:"Compare in Street View or explore the neighbouring shopfronts."},
    postpump: {title:"Post Office end",text:"Look for the yellow office, the fire buckets and the last set of dispensers before the Post Office junction.",hint:"Compare in Street View or explore the neighbouring shopfronts."},
    behind: {title:"Behind the poders",text:"Across the road from the Municipal Council, a low row of tiled shops starts at Om Sai Garments. The bread sellers stand in the gap beside it. Look for the clothes hanging under the tarps.",hint:"Compare in Street View or explore the neighbouring shopfronts."},
    naikrow: {title:"Naik Wine Mart and arcade",text:"Follow the veranda past Naik Wine Mart, the old timber doors and the clinic to the clothes on display near Margao Residency.",hint:"Compare in Street View or explore the neighbouring shopfronts."},
    residency: {title:"Margao Residency",text:"Climb the steps to the lobby. The long windows and restaurant board run above the shops and the ice cream counter.",hint:"Compare in Street View or explore the neighbouring shopfronts."},
    nova: {title:"Barbearia Nova row",text:"Across the side street, the orange CMM Arena sign leads to the older section of the balcony above Barbearia Nova.",hint:"Compare in Street View or explore the neighbouring shopfronts."},
    saloon: {title:"Barbearia Nova",text:"Look inside the barbershop for the chairs facing the mirrors and a haircut in progress.",hint:"Compare in Street View or explore the neighbouring shopfronts."},
    sabina: {title:"Sabina Hotel",text:"Look for the red rooftop arrow across from the SBI motorcycle taxis. The outside stair leads to the dining room above the counter.",hint:"Compare in Street View or choose another nearby stop."},
    sbipilots: {title:"SBI pilots to Sabina",text:"Start beside the SBI pilots. Look diagonally across M Menezes Road for Sabina at the entrance to the Old Bus Stand.",hint:"Compare in Street View or choose another nearby stop."},
    sabinacorner: {title:"M Menezes Road corner",text:"Follow the side of Sabina past the mobile repair counter, cold drink shop and the second flight of metal stairs.",hint:"Compare in Street View or choose another nearby stop."},
    oldstand: {title:"Old Bus Stand",text:"Follow the line of auto-rickshaws and small stalls towards the blue glass of Gomant Vidya Niketan.",hint:"Compare in Street View or choose another nearby stop."},
    busbays: {title:"Local bus bays",text:"The local buses park nose out in front of a covered waiting area behind the petrol pumps.",hint:"Compare in Street View or choose another nearby stop."},
    gomant: {title:"Gomant Vidya Niketan",text:"The blue glass entrance faces the bus stand. The auditorium stretches back along the road towards the Post Office.",hint:"Compare in Street View or choose another nearby stop."},
    gomantshops: {title:"Gomant shop arcade",text:"Turn the corner under the projecting upper floors to find the shop arcade facing the Post Office.",hint:"Compare in Street View or choose another nearby stop."},
    kandeel: {title:"Kandeel entrance",text:"Follow the yellow window frames past the red electrical cabinet to the open corner, where two passengers rest beneath the Kamat Hotel sign.",hint:"Compare in Street View or choose another nearby stop."},
    lohia: {title:"Lohia Maidan",text:"Look over the white and red pillars into the stepped square. The stage is on the far side against the old building.",hint:"Compare in Street View or choose another nearby stop."},
    lohiastage: {title:"Lohia Maidan stage",text:"Look across the open, stepped paving towards the curved stage and the lettering on its red stone wall.",hint:"Compare in Street View or choose another nearby stop."},
    sbicorner: {
      title: "SBI’s corner entrance",
      text: "The entrance faces the crossing at the bend in Abade Faria Road. Look up above the blue canopy for the old bank emblem, then follow the boundary wall towards the gaddos.",
      hint: "Compare this corner with Street View or select SBI to Fatima for the whole row."
    },
    gaddos: {
      title: "The pilots at SBI",
      text: "Look for the yellow motorcycle taxi sign between the food stall and the mobile shop. Pilots wait on their bikes alongside the gaddos, the small roadside kiosks of Goa.",
      hint: "Select SBI to Fatima for the whole street. To take a pilot ride, visit the stand at the Municipal Council."
    },
    fatimagaddos: {
      title: "The gaddos by Fatima",
      text: "This stretch by the gate is lined with phone repair counters, shelves of cases and little signs offering photocopies. Look for the driveway between the school and the bank.",
      hint: "Select SBI to Fatima to see where the two rows of kiosks meet the school."
    },
    sbiside: {
      title: "From SBI to Fatima",
      text: "Follow the corrugated awnings towards the school. The driveway beside Sagar Juice Centre breaks the row. Above the stalls you can see the bank’s open terrace and twin rooflines.",
      hint: "Select Gaddos & SBI pilots for a closer look at the counters and the taxi stand."
    },
    fatimafaces: {
      title: "At the morning assembly",
      text: "Watch the pupils blink, glance towards the lectern and close their eyes for a quiet moment. Each row follows the speaker at its own pace.",
      hint: "Select Fatima front row for the uniforms or Morning assembly to see all eighteen classes."
    },
    fatimarows: {
      title: "The front row at Fatima",
      text: "Watch the front rows follow the speaker’s cues. Look for the striped sleeves, school badges and coloured ID lanyards.",
      hint: "For a wide view, select Morning assembly. If the scene is paused, select Play motion."
    },
    fatimaassembly: {
      title: "Morning assembly at Fatima",
      text: "Eighteen classes fill the court. Watch the rows join hands, bow their heads and applaud as a pupil leads the gathering at the microphone.",
      hint: "The outdoor assembly runs from 7:45 to 8:45 am in dry weather on Everyday. Select Morning assembly to return to 8 am."
    },
    fatimabalcony: {
      title: "Across the court",
      text: "Beyond the basketball hoop, a row of columns carries the long red balcony. The tiled roof steps up on the left. Look through the gaps below the classrooms."
    },
    fatimaroof: {
      title: "Above Fatima Convent",
      text: "Follow the tiled roof from the entrance garden around the corner towards SBI. The pale roofs enclose a small open square, separate from the much larger playground."
    },
    post: {
      title: "Margao Head Post Office",
      text: "A heritage building on the north side of the square. The post office has worked from here for decades."
    },
    sbi: {
      title: "SBI Margao Main Branch",
      text: "The long building across the road from the garden. In this model the Diwali lantern stalls are set up along its front."
    },
    south: {
      title: "Municipal Garden",
      text: "Its official name is Praça Jorge Barreto. Many of the town's offices and restaurants are gathered around it."
    },
    north: {
      title: "Aga Khan Children's Park · 1959",
      text: "Local businessman Abdul Javerbhai Mavany built this end of the garden in 1959, in honour of the Aga Khan's visit to Goa."
    },
    pilots: {
      title: "The motorcycle pilots",
      text: "In Goa, a pilot is someone who drives a motorcycle taxi. The bikes are black with a yellow front mudguard. The government began issuing permits in 1981. The stand fills up from 7 in the morning and empties by 10 at night. Passengers go to SBI, the Post Office, the Mabai shops or Grace Church. Follow one, or take a ride yourself."
    },
    market: {
      title: "The poders",
      text: "Poder comes from padeiro, the Portuguese word for baker. They stand behind the Council, in the gap between Barbearia Nova and Om Sai Garments. They sell fresh pav, poli and bangle-shaped kakan from the backs of their bicycles, wrapped in blue sheets and hung with bags of bread."
    },
    mandap: {
      title: "Ganapati Mandap",
      text: "The Ganesh festival is set up under the garden's own roof, with the idol facing SBI. Above it hangs the matoli of fruit, leaves and flowers."
    },
    santa: {
      title: "Meet Santa",
      text: "He's outside Grace Optics, just below the church steps.",
      hint: "Tap Santa, or use the Wave button."
    },
    parade: {
      title: "The parade road",
      text: "The Carnival and Shigmo floats roll past here, between the garden and Grace Church, on their way to Municipal Square."
    },
    mabaiwalk: {title: "Along the Mabai shops", text: "Stroll through the arcade below Hotel Mabai.", hint: "Walk with the arrows, or W A S D. Drag to look around."},
    southwalk: {title: "Past Federal Bank", text: "Follow the shopfronts south towards Grace Church.", hint: "Walk with the arrows, or W A S D. Drag to look around."}
  },
  tour: {
    day: {title: "A Day in Margao", text: "One easy morning, through your own eyes. Buy pav, poli or kakan, pick up the newspaper, ride behind a motorcycle pilot, eat ros omelette in the evening, or ask for a mission. There is no clock and nothing to win.", hint: "Pick what you like and he walks there by himself. Drag to look around. To walk yourself, use the arrows or W A S D and follow the dots."},
    drone: {title: "Drone tour", text: "Sit back. The camera circles the Council, the garden, Fatima School and the church."},
    scooter: {title: "Scooter tour", text: "Sit back and ride past SBI and Fatima School to the Post Office."},
    walk: {title: "Walking tour", text: "Sit back. You'll stroll through the garden, cross the road and climb the 28 steps to Grace Church."},
    wander: {title: "Free walk", text: "Go wherever you like. Residents nearby will stop to talk. To hire a motorcycle pilot, walk up to him beside the Council.", hint: "Walk with the arrows, or W A S D. Drag to look around."},
    ride: {title: "Ride a scooter", text: "The road is yours, but the traffic is real enough.", hint: "↑ to go, ↓ to brake, ← → to steer. L and R are the indicators."},
    free: {title: "Free flight", text: "Fly over the town at your own pace.", hint: "Arrows to move, Up and Down for height. Drag to look around."}
  }
};
