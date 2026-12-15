// Usage: node set-domain.js https://your-real-domain.com
const fs=require("fs"),d=(process.argv[2]||"").replace(/\/+$/,"");
if(!/^https?:\/\//.test(d)){console.log("Usage: node set-domain.js https://your-domain.com");process.exit(1);}
for(const f of ["index.html","ac.html","pool.html","washer.html","expert.html","expert.js","robots.txt","sitemap.xml"]){
  fs.writeFileSync(f,fs.readFileSync(f,"utf8").split("https://YOUR-DOMAIN.com").join(d));}
console.log("Done. Domain set to",d);
