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
  ["https://www.google.com/maps/search/?api=1&query=Ashok+Ros+Omelette+Margao", "Ros omelette carts by the Old Bus Stand: place, evening hours and photographs · Google Maps, December 2026"],
  ["https://goastreets.com/building-a-home-on-broken-eggs/", "The omelette carts of the old Margao bus stand · Goa Streets"],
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
  ["https://www.flickr.com/photos/joegoauk73/15226350541","Poders behind the Municipality · joegoauk73, September 2014"],
  ["https://www.magzter.com/hi/stories/lifestyle/Incredible-Goa/HONK-IF-YOU-LOVE-PO","The poder and his bread · Incredible Goa"],
  ["https://www.thegoan.net/life-sunday/from-entrudo-to-floats-the-evolution-of-goa’s-carnival/143426.html","How Goa’s Carnival evolved · The Goan"],
  ["https://utsav.gov.in/view-event/shigmotsav-2","Shigmotsav · Utsav, Ministry of Tourism"],
  ["https://www.incredibleindia.gov.in/en/festivals-and-events/goa/narak-chaturdashi","Narkasur and Narak Chaturdashi · Incredible India"],
  ["https://www.outlooktraveller.com/experiences/heritage/did-you-know-about-goas-unique-diwali-celebrations-the-narakasura-chaturdashi","Akash kandil lanterns · Outlook Traveller"],
  ["https://www.goya.in/blog/in-goa-ganesh-chaturthi-is-a-celebration-of-nature","The matoli · Goya"]
];

window.frontageViews = Object.fromEntries(Object.entries({federal:0,raikar:1,mabaisouth:2,southwalk:2,mabai:3,mabaiwalk:3,klobby:3}).map(([key,i])=>[key,window.MargaoSources[i][0]]));

window.MargaoPhotos.fatimabalcony={caption:"Installation Day · School photograph",external:true,source:"https://www.fatimaconventschoolgoa.com/wp-content/uploads/Intstallation-Day.jpg",credit:"Fatima Convent High School, Margao"};
window.MargaoSources.push(["https://www.fatimaconventschoolgoa.com/gallery/","Fatima Convent High School · Children's Day and the staircase"],["https://www.fatimaconventschoolgoa.com/wp-content/uploads/DSC00433.jpg","Eco Club · Fatima Convent, Margao"],["https://www.fatimaconventschoolgoa.com/wp-content/uploads/Intstallation-Day.jpg","Installation Day · Fatima Convent, Margao"]);
window.MargaoPhotos.fatimaroof=window.MargaoPhotos.school;
window.MargaoPhotos.fatimaplay={caption:"Inside the school grounds",external:true,source:"https://www.mychildmyschool.com/public/uploads/documents/764/208_IMG_20210906_000855.jpg",credit:"Fatima courtyard · MyChildMySchool"};
window.MargaoPhotos.fatimainside={caption:"School court · 2018",external:true,source:"https://www.google.com/maps/place/Fatima+Convent+High+School/@15.2732504,73.9570631,3a,101.7y,90t/data=!3m8!1e2!3m6!1sCIHM0ogKEICAgICktZ2hjwE!2e10!3e12!6shttps:%2F%2Flh3.googleusercontent.com%2Fgps-cs-s%2FALf8eb7Af_vBgqtdsEV49kY6Cb0AKnyffgRYcrNwRBmIdsDtfAQVmCOow3k4PmFNNSOVY8zK53d-c2tzfuV9Kg1t9W7f1KB5heC-JQmcDm6hB3qHMCvXDvKJSZ0RSyaJCnjbqAZ4NpNIxA%3Dw203-h117-k-no!7i709!8i409!4m7!3m6!1s0x3bbfb3e8550fec77:0x7af0c27ba4c1c616!8m2!3d15.2733791!4d73.9570702!10e5!16s%2Fg%2F11bwnxz31l",credit:"Fatima Convent High School · Google Maps"};
window.frontageViews.school="https://www.google.com/maps/@?api=1&map_action=pano&pano=zmOZS8pOcrwfBdgsnRtzwQ&heading=191&pitch=12&fov=78";
window.frontageViews.fatimaside="https://www.google.com/maps/@?api=1&map_action=pano&pano=pdJJGmqPvx_22ojHUM6VRg&heading=49&pitch=6&fov=75";
window.MargaoSources.push(["https://www.mychildmyschool.com/public/uploads/documents/764/208_IMG_20210906_000855.jpg","Fatima Convent courtyard · MyChildMySchool"],["https://www.mychildmyschool.com/public/uploads/documents/763/209_2023-08-27.jpg","Fatima Convent from Rua Miguel de Loyola Furtado · MyChildMySchool"]);
window.frontageViews.fatimacourt="https://www.google.com/maps/@?api=1&map_action=pano&pano=9Cm0Kdp28Q788zQXjiVLeA&heading=102&pitch=4&fov=86";

window.frontageViews.fatimagaddos="https://www.google.com/maps/@?api=1&map_action=pano&pano=5o2KT_qmZVEJO6A8FgpyRA&heading=162&pitch=0&fov=76";
window.frontageViews.gaddos="https://www.google.com/maps/@?api=1&map_action=pano&pano=StaNnMYdu3i2pgWSDbdjNw&heading=169&pitch=3&fov=85";
window.frontageViews.sbiside="https://www.google.com/maps/@?api=1&map_action=pano&pano=eAbNsZeMZTZrOmhfDFUfPw&heading=139&pitch=6&fov=54";

window.MargaoPhotos.fatimaassembly={caption:"Uniform reference · Installation Day",external:true,source:"https://www.fatimaconventschoolgoa.com/wp-content/uploads/Intstallation-Day.jpg",credit:"Fatima Convent High School, Margao"};
window.MargaoPhotos.fatimafaces=window.MargaoPhotos.fatimarows=window.MargaoPhotos.fatimaassembly;

window.frontageViews.sbicorner="https://www.google.com/maps/@?api=1&map_action=pano&pano=n_DE56d7WDBQL9Qi2Tl-kg&heading=225&pitch=12&fov=70";

window.frontageViews.avenue="https://www.google.com/maps/@?api=1&map_action=pano&pano=TbjFvgP1jdL9ucyomTDVcA&heading=305&pitch=10&fov=85";
window.frontageViews.longuinhos="https://www.google.com/maps/@?api=1&map_action=pano&pano=mz25Z9nYZmglOJ5HeZjOOg&heading=313&pitch=6&fov=90";
window.frontageViews.penguim="https://www.google.com/maps/@?api=1&map_action=pano&pano=f3jUqnXsvFRsjMU0yl4Ehg&heading=260&pitch=9&fov=80";
window.frontageViews.carocenter="https://www.google.com/maps/@?api=1&map_action=pano&pano=jVkyAqxcFsTNzYfpSq3j-w&heading=261&pitch=21&fov=90";
window.frontageViews.bharne="https://www.google.com/maps/@?api=1&map_action=pano&pano=dBV0jz3pL4Dl5evg7oNUaw&heading=259&pitch=12&fov=83";
window.frontageViews.costapereira="https://www.google.com/maps/@?api=1&map_action=pano&pano=PaR8P76gr1KTkH2ZCyFu2w&heading=259&pitch=15&fov=83";
window.frontageViews.pimenta="https://www.google.com/maps/@?api=1&map_action=pano&pano=tAbEHzbd9TqX-7t0tPPkDg&heading=226&pitch=7&fov=82";

window.frontageViews.collectorate="https://www.google.com/maps/@?api=1&map_action=pano&pano=EtVh00AUK-Ots9aJcX-Njg&heading=88&pitch=14&fov=90";
window.frontageViews.officegate="https://www.google.com/maps/@?api=1&map_action=pano&pano=MOuDipTqg5O2lpUCiuCHuQ&heading=66&pitch=13&fov=90";
window.frontageViews.mabaisteps="https://www.google.com/maps/@?api=1&map_action=pano&pano=VmUQx5sKr3Y5skzRDMQYgA&heading=110&pitch=1&fov=69";
window.frontageViews.officecorner="https://www.google.com/maps/@?api=1&map_action=pano&pano=19VfAvG1wrlOI8Y_R4TTcg&heading=21&pitch=7&fov=85";

window.frontageViews.kamat="https://www.google.com/maps/@?api=1&map_action=pano&pano=gJuO82Mu_ltQmsg7CJHnQQ&heading=110&pitch=10&fov=87";
window.frontageViews.kamatdoor="https://www.google.com/maps/@?api=1&map_action=pano&pano=6d0qy-oDnds1NxJlvF1lrQ&heading=40&pitch=13&fov=86";
window.frontageViews.busstop="https://www.google.com/maps/@?api=1&map_action=pano&pano=duU7PoMvTrjVasbqqp5w5w&heading=77&pitch=4&fov=90";
window.frontageViews.kamatroad="https://www.google.com/maps/@?api=1&map_action=pano&pano=duU7PoMvTrjVasbqqp5w5w&heading=17&pitch=6&fov=90";

window.frontageViews.petrolrow="https://www.google.com/maps/@?api=1&map_action=pano&pano=2FUPvXvjpWXp2fe4ioW71Q&heading=345&pitch=1&fov=85";
window.frontageViews.bharat="https://www.google.com/maps/@?api=1&map_action=pano&pano=bam1Pe18gyxFwYzZRwAaUg&heading=284&pitch=2&fov=90";
window.frontageViews.clubhp="https://www.google.com/maps/@?api=1&map_action=pano&pano=hw3dFL__av8lBQQaUL7cDg&heading=274&pitch=2&fov=90";
window.frontageViews.postpump="https://www.google.com/maps/@?api=1&map_action=pano&pano=-qcSYPx-ldk0qOGFOGH8Bg&heading=305&pitch=4&fov=90";
window.frontageViews.behind="https://www.google.com/maps/@?api=1&map_action=pano&pano=LoA1R67mBglIQmusX7DRNg&heading=172&pitch=3&fov=90";
window.frontageViews.naikrow="https://www.google.com/maps/@?api=1&map_action=pano&pano=sKx7SSNu-leJMGDdd_TvTg&heading=154&pitch=0&fov=38";
window.frontageViews.residency="https://www.google.com/maps/@?api=1&map_action=pano&pano=mz25Z9nYZmglOJ5HeZjOOg&heading=157&pitch=3&fov=90";
window.frontageViews.nova="https://www.google.com/maps/@?api=1&map_action=pano&pano=CAgBrVLyqmomGh_j-eCEsQ&heading=162&pitch=3&fov=90";
window.frontageViews.saloon="https://www.google.com/maps/@?api=1&map_action=pano&pano=UGHL9UPFuLk9VngXv-udlw&heading=115&pitch=2&fov=90";

window.frontageViews.sabina="https://www.google.com/maps/@?api=1&map_action=pano&pano=Wejg-SJbd1L7icxSkBUAng&heading=269&pitch=7&fov=90";
window.frontageViews.sbipilots="https://www.google.com/maps/@?api=1&map_action=pano&pano=eAbNsZeMZTZrOmhfDFUfPw&heading=297&pitch=4&fov=90";
window.frontageViews.sabinacorner="https://www.google.com/maps/@?api=1&map_action=pano&pano=5o2KT_qmZVEJO6A8FgpyRA&heading=310&pitch=4&fov=90";
window.frontageViews.oldstand="https://www.google.com/maps/@?api=1&map_action=pano&pano=Wejg-SJbd1L7icxSkBUAng&heading=349&pitch=1&fov=85";
window.frontageViews.busbays="https://www.google.com/maps/@?api=1&map_action=pano&pano=mpHhn1U7UEKFNHGLjlgN1w&heading=75&pitch=1&fov=90";
window.frontageViews.gomant="https://www.google.com/maps/@?api=1&map_action=pano&pano=dmKpO54W6WpsIiBRRgQLxg&heading=344&pitch=13&fov=86";
window.frontageViews.gomantshops="https://www.google.com/maps/@?api=1&map_action=pano&pano=qK_wH9kS6nC0tRVSgV9ybw&heading=320&pitch=7&fov=89";
window.frontageViews.kandeel="https://www.google.com/maps/@?api=1&map_action=pano&pano=VZJLfOozsD3m0Ig3OGiyvA&heading=151&pitch=3&fov=96";
window.frontageViews.lohia="https://www.google.com/maps/@?api=1&map_action=pano&pano=8_5UPTnJormME-B9DBxtEg&heading=184&pitch=-2&fov=90";
window.frontageViews.lohiastage="https://www.google.com/maps/@?api=1&map_action=pano&pano=nfbzXV6ahavVuFT4lfqG4Q&heading=254&pitch=0&fov=79";

window.frontageViews.comunidade="https://www.google.com/maps/@?api=1&map_action=pano&pano=nvar7wpKVQ2KL1zE_E9fQw&heading=54&pitch=5&fov=100";
window.frontageViews.snows="https://www.google.com/maps/@?api=1&map_action=pano&pano=XtK1Zf8zmxnqflMoksgmCQ&heading=15&pitch=5&fov=75";
