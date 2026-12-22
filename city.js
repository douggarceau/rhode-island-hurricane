/* City settings. To set up another city, change this file, the data folder (crime, town and neighborhood files) and the file photos in crimephotos.js.
   log: a Socrata police log with case_number, location, arrest_date, offense_desc and statute_desc. roads: a TIGER roads map service. */
window.CITY={
 "name": "Rhode Island",
 "mail": "publisher@islandnewsmedia.com",
 "state": "Rhode Island",
 "city": "Providence",
 "site": "https://rhodeislandhurricane.com/",
 "tz": "America/New_York",
 "log": "https://data.providenceri.gov/resource/rz3y-pz8v.json",
 "logPage": "https://data.providenceri.gov/d/rz3y-pz8v",
 "phone": [
  "Providence Police (non-emergency)",
  "+14012723121",
  "401-272-3121"
 ],
 "cityBounds": [
  [
   -71.474,
   41.772
  ],
  [
   -71.372,
   41.861
  ]
 ],
 "stateBounds": [
  [
   -71.89,
   41.31
  ],
  [
   -71.11,
   42.02
  ]
 ],
 "roads": "https://maps.edc.uri.edu/arcgis/rest/services/Atlas_TRANS/TIGER_Roads_2005/MapServer/0/query?f=json&returnGeometry=false&orderByFields=OBJECTID&outFields=FENAME,FETYPE,FEDIRP,FRADDL,TOADDL,FRADDR,TOADDR,FRLAT,FRLONG,TOLAT,TOLONG&where=",
 "roadsWhere": "(COUSUBL=59000 OR COUSUBR=59000) AND FENAME<>' '",
 "scanners": [
  [
   "40425",
   "Listen: Police and Fire"
  ],
  [
   "46767",
   "Listen: Bristol Police"
  ],
  [
   "33869",
   "Listen: Providence Fire"
  ],
  [
   "47842",
   "Listen: Warwick Public Safety"
  ],
  [
   "43728",
   "Listen: Marine and Coast Guard"
  ]
 ],
 "radioAll": "https://www.broadcastify.com/listen/stid/44/publicsafety",
 "compare": [
  "College Hill",
  "Federal Hill"
 ],
 "logs": [
  [
   "Rhode Island State Police",
   "https://www.ri.gov/press/",
   "Statewide. Arrest releases by barracks, mixed with other state news."
  ],
  [
   "Cranston",
   "https://cranstonpoliceri.gov/arrestlogs/",
   "Police arrest log."
  ],
  [
   "Warwick",
   "https://www.warwickpd.org/index.php/surveys-reports/wpd-arrest-log",
   "Police arrest log, by month."
  ],
  [
   "Tiverton",
   "https://www.tiverton.ri.gov/348/Arrest-Blotter",
   "Police arrest log, every two weeks."
  ],
  [
   "Providence",
   "https://data.providenceri.gov/d/rz3y-pz8v",
   "Police case log."
  ],
  [
   "University of Rhode Island",
   "https://web.uri.edu/police/daily-activity-logs/",
   "Campus police daily log."
  ]
 ],
 "towns": [
  "Barrington",
  "Bristol",
  "Burrillville",
  "Central Falls",
  "Charlestown",
  "Coventry",
  "Cranston",
  "Cumberland",
  "East Greenwich",
  "East Providence",
  "Exeter",
  "Foster",
  "Glocester",
  "Hopkinton",
  "Jamestown",
  "Johnston",
  "Lincoln",
  "Little Compton",
  "Middletown",
  "Narragansett",
  "New Shoreham",
  "Newport",
  "North Kingstown",
  "North Providence",
  "North Smithfield",
  "Pawtucket",
  "Portsmouth",
  "Providence",
  "Richmond",
  "Scituate",
  "Smithfield",
  "South Kingstown",
  "Tiverton",
  "Warren",
  "Warwick",
  "West Greenwich",
  "West Warwick",
  "Westerly",
  "Woonsocket"
 ]
};
