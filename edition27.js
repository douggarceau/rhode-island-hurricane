/* Local publication settings. Shared layout code lives in theme27.js and press.js. */
window.EDITION27={
  "press": {
    "tiles": [
      {
        "id": "amadeus",
        "title": "Amadeus School of Drums",
        "url": "https://amadeusschoolofdrums.com/",
        "label": "Amadeus School of Drums",
        "image": "https://douggarceau.com/showcase/img/drums-white-kit.webp",
        "eager": true
      },
      {
        "id": "enclave",
        "title": "Enclave · Global Cancer Resource Center",
        "url": "https://douggarceau.com/enclave/",
        "label": "Cancer news",
        "image": "https://douggarceau.com/showcase/img/mast/enclave-fill.png?v=1",
        "eager": true
      },
      {
        "id": "jamestown",
        "title": "Jamestown Island News",
        "url": "https://jamestownislandnews.com/",
        "label": "",
        "image": "https://douggarceau.com/showcase/img/mast/jamestown-fill.png?v=1",
        "eager": false
      },
      {
        "id": "genclave",
        "title": "Global Enclave",
        "url": "https://newspace.douggarceau.workers.dev/",
        "label": "Cancer community",
        "image": "https://douggarceau.com/showcase/img/mast/genclave-fill.png?v=1",
        "eager": false
      },
      {
        "id": "quartzsite",
        "title": "Quartzsite, Arizona",
        "url": "https://douggarceau.com/quartzsite/",
        "label": "",
        "image": "https://douggarceau.com/showcase/img/mast/quartzsite-fill.png?v=1",
        "eager": false
      },
      {
        "id": "future",
        "title": "Future Watch",
        "url": "https://douggarceau.com/future-watch/",
        "label": "Technology",
        "image": "https://douggarceau.com/showcase/img/mast/future-fill.png?v=1",
        "eager": false
      },
      {
        "id": "ghost",
        "title": "Ghost Wealth Systems",
        "url": "https://douggarceau.com/ghost/",
        "label": "Markets",
        "image": "https://douggarceau.com/showcase/img/mast/ghost-fill.png?v=1",
        "eager": false
      }
    ],
    "railCount": 2,
    "mobileMore": false,
    "localRail": false,
    "updates": [
      "headlines",
      "cal"
    ],
    "book": {
      "url": "https://douggarceau.com/blizzard1978/",
      "image": "https://douggarceau.com/blizzard-anniversary-cover.webp",
      "title": "The Blizzard of ’78",
      "placement": "menu"
    }
  },
  "town": false,
  "statewide": true,
  "local": false,
  "publisher": "Island News Media Productions LLC",
  "contact": "publisher@islandnewsmedia.com",
  "network": {
    "name": "Island News Media",
    "url": "https://islandnewsmedia.com/"
  }
};

/* Which calendar an event belongs to, as in Seattle: music runs in the Rhode Island Music Calendar on page one, everything else under Other Events. */
window.MUSIC27=e=>/^(live|music|concert|jazz|blues|rock|hard rock|hardcore|metal|industrial|goth|indie|alternative|punk|rockabilly|country|americana|bluegrass|acoustic|folk|pop|soul|r&b|funk|rap|hip-hop|reggae|latin|world|classical|choral|chamber|opera|experimental)$/i.test(e.genre||'')||(!/^(worship|festival|film|volunteer|recreation|civic|support|recovery)$/i.test(e.genre||'')&&/\b(big band|concert|live music|old time music|opera|open mic|symphony|philharmonic|jazz)\b/i.test(e.artists||''));
/* Which stories page one lists: arts, music, shows and film. Utility and civic items stay in All Stories. */
window.ART27=s=>!!s&&!/^today-(and-tonight|on-the-island)-/.test(s.slug)&&(/^(music|stage|culture|nightlife|film)$/.test(s.topic||'')||s.music===true||(s.topic==='news'&&/\b(music|concerts?|bands?|tour|rock|jazz|blues|philharmonic|symphony|orchestra|theat(er|re)|ballet|musical|comedy|film|movie|gallery|museum|exhibit\w*|art|festival|show|shows|club|clubs|new year|holiday)\b/i.test([s.title,s.dek].join(' '))));
