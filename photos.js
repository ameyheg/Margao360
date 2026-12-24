"use strict";

window.MargaoPhotos = {
  council:{
    caption:"The entrance arcade in its 2024 ochre paint.",
    alt:"The Municipal Council from the garden crossing, showing three central arches and the upper arcade",
    path:"media/council.webp",
    source:"https://commons.wikimedia.org/wiki/File:Front_Elevation_of_Margao_Municipal_Council.jpg",
    credit:"iMahesh · Wikimedia Commons · CC BY-SA 4.0 · number plates blurred",
    license:"https://creativecommons.org/licenses/by-sa/4.0/"
  },
  south:{
    caption:"The paths and planting in Amey Hegde’s garden photograph.",
    alt:"Amey Hegde’s photo of Municipal Garden in Margao",
    path:"media/garden-photo.webp",
    fallback:"media/garden-aerial.webp",
    source:"https://commons.wikimedia.org/wiki/File:Margao_muncipal_garden.jpg",
    credit:"Amey Hegde · Wikimedia Commons · CC BY-SA 3.0",
    license:"https://creativecommons.org/licenses/by-sa/3.0/"
  },
  grace:{
    caption:"The raised church and the roof outline in the aerial reference.",
    alt:"Aerial photo showing the roof and courtyard of Grace Church across the road from Municipal Garden",
    path:"media/church-aerial.webp",
    source:"https://www.gracechurchmargao.com/history",
    credit:"Church history and photographs · Our Lady of Grace parish",
    note:"Photo from the annotated aerial supplied for the reconstruction."
  },
  steps:{
    caption:"The street-level stairs, with the entrance arch and cross.",
    external:true,
    source:"https://www.gomantaktimes.com/my-goa/things-to-do/one-of-goas-modern-churches-our-lady-of-grace-church-margao",
    credit:"Grace Church staircase photograph · Gomantak Times"
  },
  school:{
    caption:"The roof and courtyard in the aerial reference.",
    alt:"Annotated aerial photo of Fatima Convent High School, showing the roof and courtyard",
    path:"media/school.webp",
    source:"https://www.fatimaconventschoolgoa.com/",
    credit:"Fatima Convent High School",
    note:"Annotated aerial supplied for the reconstruction. ",
    more:["https://goanarchitecture.blogspot.com/2007/10/art-deco-schools-of-margao-ushering-in.html","Fatima Convent entrance photograph · Goan Architecture archive"]
  },
  post:{
    caption:"The red-and-cream arcade and front steps in December 2018.",
    alt:"Street photo of the red and cream Margao Head Post Office arcade, December 2018",
    path:"media/post-photo.webp",
    fallback:"media/post-aerial.webp",
    source:"https://commons.wikimedia.org/wiki/File:Margao_Post_Office,_December_2018.jpg",
    credit:"SerTanmay · Wikimedia Commons · CC BY-SA 4.0",
    license:"https://creativecommons.org/licenses/by-sa/4.0/"
  },
  sbi:{
    caption:"The long SBI building and its setback from the road beside the garden.",
    alt:"Annotated aerial photo identifying SBI Margao Main Branch on the road beside Municipal Garden",
    path:"media/sbi.webp",
    source:"https://www.google.com/maps/@?api=1&map_action=pano&pano=WummECinUQyP5WPkoalf4A&heading=269&pitch=1&fov=90",
    credit:"Open the main branch in Google Street View",
    note:"Photo from the annotated aerial supplied for the reconstruction."
  }
};
window.MargaoSources = [
  ["https://www.goa.gov.in/wp-content/uploads/2023/02/HELICOPTER-FLOATS.pdf", "Selection of the person who plays King Momo · Government of Goa"],
  ["https://livenewsgoa.com/shigmo-float-parade-keeps-panaji-buzzing-till-wee-hours/", "Tiger and goddess tableau at Panaji Shigmo, 2024 · Live News Goa"],
  ["https://www.gomantaktimes.com/ampstories/web-stories/margao-carnival-a-feast-of-colour-and-culture", "King Momo and the mask float in Margao, 2024 · Rohan Fernandes, Gomantak Times"],
  ["https://www.gomantaktimes.com/ampstories/web-stories/panjim-carnival-2025-captures-hearts", "King Momo’s red and gold float, Panjim 2025 · Rohan Fernandes, Gomantak Times"],
  ["https://www.thegoan.net/goa-news/shigmo-parade-witnesses-huge-turnout-in-margao/82003.html", "Margao Shigmo tableaux · The Goan"],
  ["https://www.gomantaktimes.com/ampstories/web-stories/margao-lights-up-in-pre-diwali-naraka-chaturdashi-celebrations", "Narkasur at Margao’s SGPDA Ground · Vrutha Karmali, Gomantak Times"],
  ["https://www.google.com/maps/@?api=1&map_action=pano&pano=Lrz-NhxLBk5hUxIdmIglFg&heading=88&pitch=7&fov=90", "Lavina Stores, Federal Bank and D. Raikar Jewellers · Google Street View, January 2026"],
  ["https://www.google.com/maps/@?api=1&map_action=pano&pano=4tCmcZifmfMyAjDm1kxX4w&heading=40&pitch=0&fov=90", "Mabai and Grace Estate at Raikar Stores and Studio · Google Street View, January 2026"],
  ["https://www.google.com/maps/@?api=1&map_action=pano&pano=THL0qRrjbj-VRwc872ETQw&heading=95&pitch=13&fov=90", "Dulux and the Mabai upper floors · Google Street View, January 2026"],
  ["https://www.google.com/maps/@?api=1&map_action=pano&pano=dqNxxsWa8eg0nZDi_yl9IQ&heading=86&pitch=0&fov=90", "Mabai Hotel shops and scooter parking · Google Street View, January 2026"],
  ["https://www.google.com/maps/search/?api=1&query=Specto+Opticals+Margao&query_place_id=ChIJUZF_5BmzvzsRO61T0c0nJto", "Specto Opticals · shopfront and display photos on Google Maps, September 2026"],
  ["https://www.gomantaktimes.com/my-goa/art-culture/football-mania-fails-to-dampen-margao-shigmo-parade", "Margao’s Romtamel troupes and Shigmo photographs · Gomantak Times"],
  ["https://timesofindia.indiatimes.com/city/goa/shigmo-weaves-its-magic-in-margao/articleshow/46496856.cms", "Marching musicians and float procession · The Times of India"],
  ["https://library.timelesstruths.org/music/Joy_to_the_World/midi/", "Joy to the World · public-domain Antioch score used for the Christmas arrangement"],
  ["https://www.google.com/maps/@15.27362,73.9582989,26a,90y,87h,90t/data=!3m7!1e1!3m5!1s4tCmcZifmfMyAjDm1kxX4w!2e0!7i16384!8i8192", "Grace Estate north row · Google Street View, January 2026"],
  ["https://www.google.com/maps/@15.2731765,73.9584772,25a,75y,39.15h,83.41t/data=!3m7!1e1!3m5!1s_Y_L_qOYAiq1Se_k3i4XYA!2e0!7i16384!8i8192", "Main staircase and Khadi corner · Google Street View, January 2026"],
  ["https://www.google.com/maps/@15.2731392,73.9588516,27a,90y,2h,90t/data=!3m7!1e1!3m5!1sXtK1Zf8zmxnqflMoksgmCQ!2e0!7i16384!8i8192", "Snows Goodies Corner, Vaz Enterprises and side stairs · Google Street View, January 2026"],
  ["https://www.google.com/maps/@15.2731839,73.959312,29a,75y,323.02h,90t/data=!3m7!1e1!3m5!1sC01W23d2e5eRfAWmrZcBBg!2e0!7i16384!8i8192", "Lohia Maidan-facing shop signs · Google Street View, January 2026"],
  ["https://www.gracechurchmargao.com/history", "Main staircase and 28 steps · Our Lady of Grace parish"],
  ["https://www.steinwaypianos.in/about/visit/", "Furtados showroom address at 14 Grace Estate · Steinway & Sons"],
  ["https://webhead.in/listing/24612/snows-goodies-corner", "Snows Goodies Corner, unit 17 · Trade directory"],
  ["https://magicpin.in/Goa/Margao/Grocery/Food-Centre-Cold-Storage-and-General/store/4160a7", "Food Centre Cold Storage & General, unit 21 · Store listing"],
  ["https://www.thegoan.net/goa-news/heritage-mmc-building-renovation-plan-ready-but-challenges-remain/127073.html", "Municipal Council brick-red repaint reference · The Goan"],
  ["https://sbi.bank.in/webfiles/uploads/files_2425/111020241756-Tech%20Bid%20-%20Margao.pdf#page=4", "Margao Main Branch façade repairs · SBI tender"],
  ["https://www.openstreetmap.org/way/247958937", "Municipal Garden mapped boundary · OpenStreetMap"],
  ["https://goatourism.gov.in/wp-content/uploads/2018/12/Shigmo-Route.pdf", "Shigmo routes · Goa Tourism"],
  ["https://www.thegoan.net/goa-news/permanent-venue-for-carnival-shigmo-parades-in-margao/108040.html", "Margao Carnival and Shigmo route · The Goan"],
  ["https://gaonkaari.com/dilapidated-ganesh-mandap-hosts-chaturthi-celebrations-prabhav-naik-seeks-answers/", "Existing Ganesh Mandap · Gaonkaari"],
  ["https://www.incredibleindia.gov.in/en/festivals-and-events/goa/ganesh-chavath-goa","Ganesh Chavath in Goa · Incredible India"],
  ["https://www.heraldgoa.in/goa/margao-municipal-council-building-marks-117-years-of-historic-existence-in-oblivion/170113","Municipal Council building, 1902 to 1905 · O Heraldo"],
  ["https://freepressjournal.in/goa/goa-concerns-raised-over-portuguese-era-papers-stored-in-mmcs-dingy-room","Câmara Municipal de Salcete · Free Press Journal"],
  ["https://www.theindianpanorama.news/travel/margao-goas-cultural-marvel","Aga Khan Children’s Park, 1959 · The Indian Panorama"],
  ["https://en.wikipedia.org/wiki/Margao","Praça Jorge Barreto · Wikipedia"],
  ["https://www.thegoan.net/goa-news/heritage-building-housing-margao-post-office-paints-a-sorry-picture-of-neglect-and-apathy/125308.html","Margao Post Office building · The Goan"],
  ["https://goatourism.gov.in/?p=51","Motorcycle pilots · Goa Tourism"],
  ["https://www.gomantaktimes.com/amp/story/news/goa/goas-pilots-riding-a-rough-road-face-storm-of-uncertainty","Pilot permits from 1981 · Gomantak Times"],
  ["https://www.autocarpro.in/feature/fuel-hikes-make-life-tough-for-goa-motorcycle-taxis-81748","Pilots and their bikes at a Goa stand · Autocar Professional"],
  ["https://www.heraldgoa.in/goa/margao-motorcycle-taxi-association-opposes-app-based-bike-taxi-services-ahead-of-goa-wide-protest/481661/","Margao motorcycle pilots, 2026 · O Heraldo"],
  ["https://www.magzter.com/hi/stories/lifestyle/Incredible-Goa/HONK-IF-YOU-LOVE-PO","The poder and his bread · Incredible Goa"],
  ["https://www.thegoan.net/life-sunday/from-entrudo-to-floats-the-evolution-of-goa’s-carnival/143426.html","How Goa’s Carnival evolved · The Goan"],
  ["https://utsav.gov.in/view-event/shigmotsav-2","Shigmotsav · Utsav, Ministry of Tourism"],
  ["https://www.incredibleindia.gov.in/en/festivals-and-events/goa/narak-chaturdashi","Narkasur and Narak Chaturdashi · Incredible India"],
  ["https://www.outlooktraveller.com/experiences/heritage/did-you-know-about-goas-unique-diwali-celebrations-the-narakasura-chaturdashi","Akash kandil lanterns · Outlook Traveller"],
  ["https://www.goya.in/blog/in-goa-ganesh-chaturthi-is-a-celebration-of-nature","The matoli · Goya"]
];

window.frontageViews = Object.fromEntries(Object.entries({federal:0,raikar:1,mabaisouth:2,southwalk:2,mabai:3,mabaiwalk:3,klobby:3}).map(([key,i])=>[key,window.MargaoSources[i][0]]));
