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
      hint: "Krishna fights two of them: with his bow at float 1, and with the Sudarshan Chakra at float 4."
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
      text: "One of Margao's Art Deco schools. Look for the chevrons and the stepped shapes above the door, a style that was the height of modern when it was built."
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
      text: "Poder comes from padeiro, the Portuguese word for baker. They sell fresh bread from big baskets on the backs of their bicycles."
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
    drone: {title: "Drone tour", text: "Sit back. The camera circles the Council, the garden, Fatima School and the church."},
    scooter: {title: "Scooter tour", text: "Sit back and ride past SBI and Fatima School to the Post Office."},
    walk: {title: "Walking tour", text: "Sit back. You'll stroll through the garden, cross the road and climb the 28 steps to Grace Church."},
    wander: {title: "Free walk", text: "Go wherever you like. Residents nearby will stop to talk. To hire a motorcycle pilot, walk up to him beside the Council.", hint: "Walk with the arrows, or W A S D. Drag to look around."},
    ride: {title: "Ride a scooter", text: "The road is yours, but the traffic is real enough.", hint: "↑ to go, ↓ to brake, ← → to steer. L and R are the indicators."},
    free: {title: "Free flight", text: "Fly over the town at your own pace.", hint: "Arrows to move, Up and Down for height. Drag to look around."}
  }
};
