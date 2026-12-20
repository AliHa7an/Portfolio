"use client";

import { softwareRenderer } from "../guide/renderer";
import { studioScenes } from "../story/studio";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

type StudioScene = "welcome" | "software" | "mobile" | "ai" | "commerce" | "publishing" | "journal";

type SceneCanvasProps = {
  scene: StudioScene;
  resetKey: number;
  onReady: () => void;
  onError: () => void;
};

const SCENE_LABELS: Record<StudioScene, string> = {
  welcome: "Ali Hassan’s studio entrance",
  software: "a laptop with a software dashboard",
  mobile: "a pair of mobile devices",
  ai: "a voice assistant with an audio waveform",
  commerce: "shopping bags and a payment card",
  publishing: "a cloud deployment pipeline",
  journal: "a collection of technical journals",
};

function standard(color: string, roughness = 0.55, metalness = 0.22) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

function block(
  w: number,
  h: number,
  d: number,
  material: THREE.Material,
  x = 0,
  y = 0,
  z = 0,
  radius = 0.04,
) {
  const mesh = new THREE.Mesh(
    new RoundedBoxGeometry(w, h, d, 2, Math.min(radius, w * 0.4, h * 0.4, d * 0.4)),
    material,
  );
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function cylinder(
  radius: number,
  h: number,
  material: THREE.Material,
  x = 0,
  y = 0,
  z = 0,
  segments = 48,
) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, h, segments), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function canvasTexture(
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
) {
  const canvas = document.createElement("canvas");
  canvas.width = w*2;
  canvas.height = h*2;
  const ctx = canvas.getContext("2d");
  if(ctx){ctx.scale(2,2);draw(ctx,w,h)}
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function plane(w: number, h: number, texture: THREE.Texture, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({ map: texture, toneMapped: false }),
  );
  mesh.position.set(x, y, z);
  return mesh;
}

function roundedRect(
  c: CanvasRenderingContext2D,
  x: number, y: number, w: number, h: number, r: number, color: string | CanvasGradient,
) {
  c.fillStyle = color;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
}

function text(c: CanvasRenderingContext2D, value: string, x: number, y: number, size: number, color = "#d7e7ee", weight = 500) {
  c.font = `${weight>550?"bold":"normal"} ${size}px "DejaVu Sans",sans-serif`;
  c.fillStyle = color;
  c.fillText(value, x, y);
}

/** All interface textures are small procedural illustrations; no external images or fonts. */
function laptopScreen() {
  return canvasTexture(768, 480, (c, w, h) => {
    c.fillStyle = "#101c27";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#0a131d";
    c.fillRect(0, 0, 158, h);
    c.fillStyle = "#203745";
    c.fillRect(158, 0, 1, h);
    text(c, "STADIUM", 24, 38, 17, "#a3f2d9", 700);
    ["Overview", "Projects", "Deployments", "Analytics", "Settings"].forEach((item, i) => {
      if (i === 0) roundedRect(c, 13, 67, 132, 30, 6, "#244051");
      text(c, item, 27, 87 + i * 45, 14, i === 0 ? "#9bf2d7" : "#9aabb9");
    });
    text(c, "Recruitment overview", 184, 47, 25, "#eef7fa", 650);
    text(c, "Stadium staffing", 185, 75, 14, "#8ea4b6");
    ["Upcoming events", "Shifts filled", "Open roles"].forEach((label, i) => {
      const x = 184 + 184 * i;
      roundedRect(c, x, 96, 168, 82, 8, "#182d3b");
      text(c, label, x + 13, 120, 13, "#a0b2c2");
      text(c, ["12", "86%", "24"][i], x + 13, 151, 21, "#ddf6f0", 600);
    });
    roundedRect(c, 184, 195, 536, 194, 8, "#152836");
    text(c, "Shifts filled", 202, 224, 14, "#dbe7ec", 600);
    for (let i = 0; i < 4; i++) {
      c.fillStyle = "#29414c";
      c.fillRect(205, 253 + i * 37, 489, 1);
    }
    const bars = [28, 46, 41, 62, 51, 82, 74, 105, 92, 120, 106, 135, 116, 148];
    bars.forEach((v, i) => roundedRect(c, 213 + i * 34, 371 - v, 19, v, 4, i > 10 ? "#77dfc4" : "#386c77"));
    text(c, "Upcoming events", 184, 420, 15, "#dbe7ec");
    roundedRect(c, 184, 435, 535, 22, 5, "#192f3d");
    roundedRect(c, 198, 442, 80, 7, 3, "#76c5ad");
    roundedRect(c, 306, 442, 163, 7, 3, "#506b7c");
  });
}

function keyboardTexture() {
  return canvasTexture(512, 260, (c, w, h) => {
    c.fillStyle = "#11171e";
    c.fillRect(0, 0, w, h);
    for (let row = 0; row < 5; row++) {
      for (let col = 0; col < 14; col++) {
        const x = 9 + col * 35.6;
        const y = 8 + row * 49.4;
        roundedRect(c, x, y, 31.5, 43.5, 3, "#29313a");
        text(c,["~1234567890-+="," QWERTYUIOP[]"," ASDFGHJKL;"," ZXCVBNM,./",""][row][col]||"",x+10,y+24,13,"#dce8ff");
      }
    }
    roundedRect(c, 143, 205, 221, 43, 4, "#202832");
  });
}

function phoneScreen(kind: "mobile" | "commerce" | "publishing" = "mobile", alternate = false) {
  return canvasTexture(320, 640, (c, w, h) => {
    c.fillStyle = "#10212a";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#152e3a";
    c.fillRect(0, 0, w, 162);
    text(c, "9:41", 23, 29, 14, "#f4fbfd", 650);
    roundedRect(c, 256, 17, 42, 12, 4, "#91bdc8");
    if (kind === "publishing") {
      text(c, "Release", 23, 91, 33, "#f0f8f7", 700);
      text(c, "App review", 24, 122, 17, "#9db7c3");
      ["Build uploaded", "Metadata", "Privacy", "Screenshots", "Ready for review"].forEach((label, i) => {
        const y = 183 + i * 70;
        roundedRect(c, 19, y, 282, 56, 9, "#1b3a43");
        c.fillStyle = "#8ce5c2";
        c.beginPath();
        c.arc(43, y + 28, 10, 0, 2 * Math.PI);
        c.fill();
        c.strokeStyle = "#133b36";
        c.lineWidth = 2.7;
        c.beginPath();
        c.moveTo(38, y + 28);
        c.lineTo(42, y + 32);
        c.lineTo(49, y + 24);
        c.stroke();
        text(c, label, 61, y + 34, 17, "#e9f8f3", 550);
      });
    } else if (kind === "commerce") {
      text(c, "Collection", 23, 90, 30, "#eef9f7", 700);
      text(c, "Shop the essentials", 24, 120, 15, "#9db7c3");
      for (let i = 0; i < 4; i++) {
        const x = 18 + (i % 2) * 145;
        const y = 178 + Math.floor(i / 2) * 177;
        roundedRect(c, x, y, 137, 159, 10, "#1d3a46");
        roundedRect(c, x + 7, y + 7, 123, 105, 7, ["#c0a98f", "#849a94", "#abb6c3", "#7d919a"][i]);
        roundedRect(c, x + 44, y + 26, 48, 64, 7, ["#7d6757", "#416a5a", "#577486", "#47636e"][i]);
        text(c, ["Essentials", "Travel", "Studio", "Workspace"][i], x + 12, y + 138, 14, "#d8e4e8");
      }
    } else {
      text(c, alternate ? "Activity" : "Log.Fish", 23, 91, alternate ? 33 : 27, "#eef9f7", 680);
      text(c, alternate ? "Your catch history" : "Catch log", 24, 122, 17, "#9ab9c5");
      roundedRect(c, 18, 183, 284, 155, 13, "#28545a");
      text(c, alternate ? "This month" : "Personal best", 34, 214, 17, "#b1ddd6");
      text(c, alternate ? "18 catches" : "28.7 kg", 34, 267, 36, "#e1faf2", 650);
      for (let i = 0; i < 9; i++) {
        roundedRect(c, 34 + 27 * i, 313 - (14 + ((i * 13) % 32)), 13, 14 + ((i * 13) % 32), 4, "#76bcae");
      }
      ["My catches", "Locations", "Weather"].forEach((s, i) => {
        const y = 356 + 67 * i;
        roundedRect(c, 18, y, 284, 57, 10, "#1b3945");
        roundedRect(c, 30, y + 13, 31, 31, 7, "#487e7d");
        text(c, s, 75, y + 35, 18, "#e7f4f2");
      });
    }
    roundedRect(c, 18, 552, 284, 53, 12, "#8de3cc");
    text(c, kind === "publishing" ? "Review release" : kind === "commerce" ? "Browse products" : "Log a catch", 39, 585, 18, "#143a3d", 650);
    roundedRect(c, 108, 623, 104, 4, 2, "#b5cfcf");
  });
}

function phone(height: number, kind: "mobile" | "commerce" | "publishing" = "mobile", alt = false) {
  const w = height * 0.486;
  const group = new THREE.Group();
  group.add(
    block(w, height, 0.115, standard("#a0a9b3", 0.27, 0.77), 0, 0, 0, 0.065),
    block(w - 0.034, height - 0.035, 0.024, standard("#0a141c", 0.16, 0.33), 0, 0, 0.064, 0.06),
    plane(w - 0.082, height - 0.115, phoneScreen(kind, alt), 0, -0.012, 0.078),
    block(w * 0.27, 0.035, 0.007, standard("#0a131a", 0.25, 0.3), 0, height * 0.455, 0.085, 0.01),
    block(0.023, 0.23, 0.035, standard("#858f96", 0.4, 0.7), w / 2 + 0.002, height * 0.2, 0),
    block(0.023, 0.14, 0.035, standard("#858f96", 0.4, 0.7), -w / 2 - 0.002, height * 0.14, 0),
  );
  const rim=standard("#cad9ec",.15,.87),glass=standard("#061424",.1,.55);
  group.add(block(.52,.54,.055,rim,w*.19,height*.338,-.075,.045));
  for(const [x,y] of [[-.118,-.11],[-.118,.11],[.103,0]]){
    for(const [i,mat] of [rim,glass,standard("#335687",.16,.74)].entries()){
     const lens=cylinder([.111,.089,.047][i],.033,mat,w*.19+x,height*.338+y,-.114-i*.021);
     lens.rotation.x=Math.PI/2; group.add(lens);
    }
  }
  const flash=cylinder(.041,.018,standard("#fff2ca"),w*.19+.095,height*.338+.17,-.116);
  flash.rotation.x=Math.PI/2;group.add(flash);
  return group;
}

function software(target: THREE.Group) {
  const alloy = standard("#96a5ad", 0.34, 0.72);
  const dark = standard("#172630", 0.4, 0.28);
  target.add(
    block(2.81, 0.11, 1.78, alloy, 0, 0.16, 0.1, 0.045),
    block(2.73, 0.019, 1.69, standard("#455866", 0.55, 0.55), 0, 0.226, 0.1, 0.012),
    block(0.72, 0.012, 0.38, standard("#7d8d9a", 0.35, 0.53), 0, 0.251, 0.67, 0.016),
  );
  const keys = plane(2.47, 0.97, keyboardTexture(), 0, 0.244, -0.19);
  keys.rotation.x = -Math.PI / 2;
  target.add(keys);
  const hinge = cylinder(0.052, 2.62, dark, 0, 0.22, -0.75, 24);
  hinge.rotation.z = Math.PI / 2;
  target.add(hinge);
  const screen = new THREE.Group();
  screen.position.set(0, 0.22, -0.74);
  screen.rotation.x = -0.21;
  screen.add(
    block(2.79, 1.74, 0.115, alloy, 0, 0.87, 0, 0.065),
    block(2.71, 1.66, 0.02, dark, 0, 0.87, 0.065, 0.04),
    plane(2.58, 1.612, laptopScreen(), 0, 0.86, 0.08),
    block(0.14, 0.023, 0.008, standard("#11202a"), 0, 1.665, 0.086, 0.005),
  );
  const mark=plane(.49,.33,canvasTexture(240,160,(c,w,h)=>{
    c.fillStyle="#14263b";c.fillRect(0,0,w,h);text(c,"</>",33,114,93,"#96edff",700)
  }),0,.88,-.062);
  mark.rotation.y=Math.PI;screen.add(mark);
  for(const side of [-1,1]){
   for(let k=0;k<2;k++)target.add(block(.013,.04,.15,dark,side*1.408,.155,-.5+.26*k,.009));
  }
  target.add(screen);
}

function mobiles(target: THREE.Group) {
  const base = standard("#223947", 0.49, 0.65);
  const rear = phone(2.05, "mobile", true);
  rear.position.set(-0.67, 1.132, -0.28);
  rear.rotation.y = -0.28;
  rear.rotation.z = 0.15;
  const front = phone(2.23, "mobile");
  front.position.set(0.56, 1.255, 0.3);
  front.rotation.y = 0.14;
  front.rotation.z = -0.14;
  target.add(
    block(1.15, 0.12, 0.83, base, -0.67, 0.055, -0.28, 0.055),
    block(1.27, 0.14, 0.9, base, 0.56, 0.065, 0.30, 0.055),
    rear, front,
  );
}

function tube(points:number[][],radius:number,mat:THREE.Material){
 const path=new THREE.CatmullRomCurve3(points.map(([x,y,z])=>new THREE.Vector3(x,y,z)));
 return new THREE.Mesh(new THREE.TubeGeometry(path,64,radius,10,false),mat);
}
function ai(target:THREE.Group){
 const ceramic=standard("#e9f3ff",.21,.37),rim=standard("#bbd6e8",.17,.88);
 const visor=new THREE.MeshPhysicalMaterial({color:"#0b1520",metalness:.58,roughness:.11,clearcoat:1});
 const teal=new THREE.MeshBasicMaterial({color:"#4fffe6"});
 const body=new THREE.Mesh(new THREE.SphereGeometry(.99,80,52),ceramic);body.position.y=1.25;target.add(body);
 const band=new THREE.Mesh(new THREE.SphereGeometry(1.004,88,30,0,Math.PI*2,1.07,1.0),visor);band.position.y=1.25;target.add(band);
 for(const sign of [-1,1]){
  const seam=new THREE.Mesh(new THREE.TorusGeometry(.882,.015,10,92),rim);
  seam.rotation.x=Math.PI/2;seam.position.y=1.25+sign*.48;target.add(seam);
  for(let k=0;k<2;k++){
   const echo=new THREE.Mesh(new THREE.TorusGeometry(.78+k*.21,.011,8,56,1.55),k===0?teal:rim);
   echo.rotation.z=(sign===1?0:Math.PI)-.775;
   echo.position.set(.45*sign,1.25,0);target.add(echo);
  }
 }
 for(let n=-2;n<=2;n++){const sound=tube(Array.from({length:47},(_,i)=>{
  const x=(i/46-.5)*1.5,y=.22*Math.cos(9*x+n*.67)*Math.exp(-4*x*x)+n*.019;
  return [x,1.25+y,Math.sqrt(1.022-x*x-y*y)]
 }),.008,teal);sound.name="wave";sound.userData.offset=n;target.add(sound)}
 target.add(cylinder(.75,.09,rim,0,.09),cylinder(.7,.023,teal,0,.147),cylinder(.65,.03,visor,0,.161));
}
function commerce(target:THREE.Group){
 const handle=standard("#0a1425",.32,.42),chrome=standard("#d6f0ff",.18,.9);
 for(let k=0;k<2;k++){
  const bag=new THREE.Group(),mat=standard(k?"#8cdbe9":"#006679",.25,.4);
  bag.add(block(1.62,1.54,.68,mat,0,.81,0,.06),block(1.52,.025,.58,handle,0,1.58,0,.01));
  for(const z of [-.31,.31])bag.add(tube([[-.37,1.37,z],[-.35,1.85,z],[-.22,2.09,z],[0,2.17,z],[.22,2.09,z],[.35,1.85,z],[.37,1.37,z]],.039,k?chrome:handle));
  for(let i=0;i<2;i++){const logo=block(.11,.52,.055,chrome,(i-.5)*.18,.86,.36);logo.rotation.z=-.41;bag.add(logo)}
  bag.rotation.y=k?-.46:.31;bag.position.set(k?.69:-.52,0,k?.46:-.18);bag.scale.setScalar(k?.74:1.05);target.add(bag);
 }
 const card=new THREE.Group();
 card.add(block(1.13,.69,.037,chrome,0,0,0,.015),block(.18,.14,.01,standard("#ffd796",.24,.63),-.32,.05,.03));
 card.add(plane(1.1,.66,canvasTexture(360,216,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,"#134384");g.addColorStop(.49,"#0f294b");g.addColorStop(1,"#278caa");c.fillStyle=g;c.fillRect(0,0,w,h);
  text(c,"STUDIO",25,39,19,"#c8faff",700);text(c,"••••   ••••   ••••   0428",24,153,25,"white");
  text(c,"BUSINESS",25,193,14,"#d8f0ff",600);
  for(let i=0;i<2;i++){c.beginPath();c.fillStyle=i?"#ffce76":"#ff705d";c.arc(280+i*24,175,22,0,Math.PI*2);c.fill()}
 }),0,0,.021));
 card.add(block(1.12,.13,.008,handle,0,.14,-.021));
 card.rotation.set(-.3,.27,.21);card.position.set(-.27,.45,1.03);target.add(card);
}
function publishing(target: THREE.Group) {
 const ink=standard("#18253b",.27,.55),metal=standard("#72879f",.25,.84);
 const warm=new THREE.MeshBasicMaterial({color:"#ffaa31"}), white=standard("#e3f1ff",.24,.36);
 // Three physical nodes with individually mapped status panels.
 ["BUILD","TEST","DEPLOY"].forEach((phase,i)=>{
   const node=new THREE.Group(),y=.135+i*.328;
   node.add(block(2.06,.29,1.2,ink,0,0,0,.071),block(1.988,.035,1.13,i===2?warm:metal,0,.148,0,.016));
   const panel=canvasTexture(680,74,(c,w,h)=>{
     c.fillStyle="#111a2b";c.fillRect(0,0,w,h);
     text(c,"0"+(i+1),16,48,28,"#ffa834",700);text(c,phase,72,48,27,"#e5efff",700);
     for(let k=0;k<25;k++){
       roundedRect(c,245+k*12,13,6,48,3,"#35465a");
     }
     for(let k=0;k<3;k++){
       c.fillStyle=k===2?"#ffb144":"#63ead3";c.beginPath();c.arc(592+k*30,36,7,0,7);c.fill();
     }
   });
   node.add(plane(1.87,.206,panel,0,0,.602));
   for(const s of [-1,1]){
     node.add(block(.016,.152,.86,metal,1.029*s,0,0,.006),block(.022,.035,.74,warm,1.038*s,0,0,.009));
   }
   node.position.y=y;target.add(node);
 });
 target.add(block(1.952,.022,1.088,ink,0,.96,0,.01));
 const cloud=new THREE.Group();cloud.name="cloud";cloud.position.y=1.31;
 const path=new THREE.Shape();
 path.moveTo(-.74,0);path.bezierCurveTo(-1.31,0,-1.31,.82,-.72,.82);
 path.bezierCurveTo(-.57,1.43,.33,1.45,.53,.94);
 path.bezierCurveTo(1.26,1.03,1.4,0,.75,0);path.closePath();
 const shell=new THREE.Mesh(new THREE.ExtrudeGeometry(path,{depth:.32,bevelThickness:.068,bevelSize:.061,bevelSegments:6,curveSegments:32}),white);
 shell.position.z=-.16;cloud.add(shell);
 const badge=canvasTexture(700,332,(c,w,h)=>{
   c.fillStyle="#16233a";c.fillRect(0,0,w,h);
   c.fillStyle="#ffffff";c.font="bold 163px DejaVu Sans,sans-serif";c.fillText("aws",60,200);
   c.strokeStyle="#ffa31b";c.lineWidth=16;c.lineCap="round";c.lineJoin="round";c.beginPath();c.moveTo(63,232);c.quadraticCurveTo(208,302,400,222);c.stroke();
   c.beginPath();c.moveTo(354,215);c.lineTo(410,213);c.lineTo(392,261);c.stroke();
   c.strokeStyle="#46617d";c.lineWidth=4;c.beginPath();c.moveTo(462,75);c.lineTo(462,258);c.stroke();
   c.strokeStyle="#ffa31b";c.lineWidth=23;c.beginPath();c.moveTo(576,227);c.lineTo(576,98);c.moveTo(514,157);c.lineTo(576,96);c.lineTo(638,157);c.stroke();
 });
 cloud.add(block(1.59,.786,.098,ink,0,.534,.252,.05),plane(1.51,.713,badge,0,.534,.303));
 target.add(cloud);
 for(const x of [-.61,0,.61]){
   const node=cylinder(.064,.032,warm,x,.98);
   const packet=block(.078,.078,.078,warm,x,1.11,0,.017);
   packet.name="packet";packet.userData.delay=x*.45;
   target.add(node,packet);
 }
}
function journal(target: THREE.Group) {
  const paper = standard("#d7d7c5", 0.88, 0.01);
  const covers = [standard("#263f48", 0.92, 0.03), standard("#55756d", 0.85, 0.04), standard("#8b7660", 0.87, 0.03)];
  for (let i = 0; i < 3; i++) {
    const book = new THREE.Group();
    const w = 1.53 - i * 0.1;
    const d = 1.04 - i * 0.065;
    book.position.set(0.56, 0.075 + i * 0.205, 0.34);
    book.rotation.y = 0.16 - i * 0.15;
    book.add(
      block(w, 0.044, d, covers[i], 0, -0.066, 0, 0.018),
      block(w - 0.042, 0.15, d - 0.056, paper, 0.012, 0.014, 0, 0.013),
      block(w, 0.044, d, covers[i], 0, 0.101, 0, 0.018),
      block(0.075, 0.211, d, covers[i], -w / 2 + 0.045, 0.024, 0, 0.016),
    );
    for(let j=0;j<4;j++)book.add(block(w-.09,.003,.005,standard("#ad9669",.4,.23),.012,-.036+.032*j,d*.5-.026,.002));
    target.add(book);
  }
  const upright = new THREE.Group();
  upright.rotation.y = -0.13;
  upright.rotation.z = 0.055;
  upright.position.set(-0.65, 0.97, -0.18);
  upright.add(
    block(1.33, 1.90, 0.17, paper, 0, 0, 0, 0.025),
    block(1.39, 1.96, 0.041, covers[0], 0, 0, 0.102, 0.023),
    block(1.39, 1.96, 0.041, covers[0], 0, 0, -0.102, 0.023),
    block(0.068, 1.96, 0.23, covers[0], -0.68, 0, 0, 0.026),
  );
  const cover = canvasTexture(320, 460, (c, w, h) => {
    c.fillStyle = "#263f48";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "#9bc3b3";
    c.lineWidth = 2;
    c.strokeRect(19, 19, w - 38, h - 38);
    text(c, "FIELD", 36, 126, 55, "#e0eddf", 650);
    text(c, "NOTES", 36, 184, 55, "#e0eddf", 650);
    c.strokeStyle = "#9bc3b3";
    c.beginPath();
    c.moveTo(37, 213);
    c.lineTo(283, 213);
    c.stroke();
    text(c, "Engineering", 36, 269, 22, "#a4c5b6");
    text(c, "AI & product", 36, 301, 22, "#a4c5b6");
    for(let i=0;i<14;i++){
      c.strokeStyle="#77cbcf";c.lineWidth=1.5;c.beginPath();c.moveTo(38+i*12,367);c.lineTo(77+i*12,327);c.lineTo(123+i*12,367);c.stroke()
    }
    text(c, "ALI HASSAN", 36, 411, 19, "#e0eddf", 600);
  });
  upright.add(plane(1.32, 1.89, cover, 0, 0, 0.125));
  target.add(upright);
}

function disposeTree(root: THREE.Object3D) {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();
  root.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    geometries.add(object.geometry);
    const list = Array.isArray(object.material) ? object.material : [object.material];
    for (const material of list) {
      materials.add(material);
      for (const value of Object.values(material)) if (value instanceof THREE.Texture) textures.add(value);
    }
  });
  for (const texture of textures) texture.dispose();
  for (const material of materials) material.dispose();
  for (const geometry of geometries) geometry.dispose();
}

export function createDisplay(i:number){
 const model=new THREE.Group(),pivot=new THREE.Group(),bay=new THREE.Group();
 const make=[null,software,mobiles,ai,commerce,publishing,journal][i];
 if(!make)return bay;
 make(model);model.position.y=-1.1;
 if(i===5)model.scale.setScalar(.90);
 pivot.name="exhibit";pivot.add(model);bay.add(pivot);
 const ice=standard("#dec6aa",.16,.88),base=standard("#211f2b",.38,.38);
 const strip=new THREE.MeshBasicMaterial({color:0xffcf98});
 const pool=plane(2.34,1.84,canvasTexture(384,304,(c,w,h)=>{
   const g=c.createRadialGradient(w/2,h/2,6,w/2,h/2,h/2);
   g.addColorStop(0,"#050408");g.addColorStop(.62,"#0c0b11");g.addColorStop(1,"#2c2933");
   c.fillStyle=g;c.fillRect(0,0,w,h);
 }),0,-1.179,0);
 pool.rotation.x=-Math.PI/2;
 // Round the outer edge to match the plinth.
 pool.geometry.dispose();(pool as THREE.Mesh).geometry=new THREE.CircleGeometry(1.27,92);
 bay.add(pool);
 bay.add(cylinder(1.58,.115,base,0,-1.292),cylinder(1.558,.022,strip,0,-1.236),cylinder(1.53,.036,ice,0,-1.212),cylinder(1.495,.015,standard("#171620",.41,.16),0,-1.19));
 for(let k=0;k<2;k++){
  const halo=new THREE.Mesh(new THREE.TorusGeometry(1.41-k*.14,.006,6,100),k?ice:strip);
  halo.rotation.x=Math.PI/2;halo.position.y=-1.18;bay.add(halo)
 }
 return bay;
}
export function placeDisplay(bay:THREE.Group,i:number,t:number,angle:number,tilt:number,calm:boolean){
 const pivot=bay.getObjectByName("exhibit");
 if(!pivot)return;
 const wave=calm?0:Math.sin(t*1.28);
 const base=[0,-.26,-.2,.13,-.16,-.27,-.18][i];
 pivot.rotation.set(.04+tilt,base+angle+(calm?0:.27*Math.sin(.71*t)),0);
 pivot.position.y=.04+.042*wave;
 if(i===3&&!calm)pivot.traverse(o=>{
   if(o.name==="wave"){
     const amp=.74+.26*Math.sin(5*t+o.userData.offset*.75);
     o.scale.y=amp;o.position.set(0,1.25*(1-amp),.014*(1-amp))
   }
 });
 if(i===5){
   pivot.getObjectByName("cloud")!.position.y=1.31+.051*wave;
   pivot.traverse(o=>{if(o.name==="packet"){
     const u=calm ? .5 : (t*1.24+1+o.userData.delay)%1;
     o.position.y=.99+u*(.33+.051*wave);
     o.scale.setScalar(Math.sin(Math.PI*u));
   }});
 }
}
export function frameDisplay(camera:THREE.PerspectiveCamera,aspect:number,portrait:boolean){
 camera.aspect=aspect;camera.fov=35;
 camera.position.set(0,1.14,6.05);camera.lookAt(0,-.12,0);
 camera.updateProjectionMatrix();
 camera.projectionMatrix.elements[8]-=portrait ? .443:.42;
 camera.projectionMatrix.elements[9]-=portrait ? .13:.153;
 camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
 camera.updateMatrixWorld();
}
export function displayScale(aspect:number,portrait:boolean){
 return Math.min(.715,aspect*(portrait ? .55:.475))
}

type WalkControl={travel:(id:StudioScene)=>void;reset:()=>void};
export default function SceneCanvas({scene,resetKey,onReady,onError}:SceneCanvasProps){
 const mount=useRef<HTMLDivElement>(null);
 const ctrl=useRef<WalkControl|null>(null);
 const initial=useRef(scene);
 useEffect(()=>{
   const host=mount.current;if(!host)return;
   const world=new THREE.Scene(),camera=new THREE.PerspectiveCamera(35,1,.075,48);
   const calm=matchMedia("(prefers-reduced-motion: reduce)").matches;
   let renderer:THREE.WebGLRenderer|ReturnType<typeof softwareRenderer>;
   let env:THREE.WebGLRenderTarget|undefined;
   try{
    renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:"low-power",alpha:true});
    const studio=new RoomEnvironment(),pmrem=new THREE.PMREMGenerator(renderer as THREE.WebGLRenderer);
    env=pmrem.fromScene(studio,.04);studio.dispose();pmrem.dispose();
    world.environment=env.texture;world.environmentIntensity=.85;
   }catch{
    try{renderer=softwareRenderer()}catch{onError();return}
   }
   const cpu=!("isWebGLRenderer" in renderer);
   const canvas=renderer.domElement;
   canvas.style.cssText="width:100%;height:100%;display:block;touch-action:none;cursor:grab";
   host.appendChild(canvas);
   let stopped=false,raf=0,sent=false,index=studioScenes.findIndex(s=>s.id===initial.current),t0=performance.now(),dragX=0,dragY=0;
   let drag:{x:number;y:number;u:number;v:number}|null=null;
   const key=new THREE.DirectionalLight(0xffdeb7,1.72);key.position.set(4,6,7);
   const rim=new THREE.DirectionalLight(0x9988ff,2.6);rim.position.set(-5,4,-3);
   world.add(key,rim,new THREE.HemisphereLight(0xe4eeff,0x8391b8,.68));
   let bay=createDisplay(index),last=-1000,scale=1;
   world.add(bay);
   function draw(now:number){
     raf=0;if(stopped||document.hidden)return;
     if(index&&!calm&&!drag&&now-last<(now-t0<1640?(cpu?48:32):(cpu?90:50))){schedule();return}
     last=now;
     const u=calm?1:Math.min(1,Math.max(0,(now-t0-180)/1380));
     const ease=u*u*(3-2*u);
     bay.scale.setScalar(scale);
     // Move the actual geometry along the camera axis, from the distant
     // workbench into the presentation area. The host stays in place.
     bay.position.z=-10.5*(1-ease);
     bay.position.y=-1.69*(1-ease);

     bay.visible=u>0;bay.position.x=1.7*(1-ease);
     placeDisplay(bay,index,now*.001,dragX+(1-ease)*1.07,dragY,calm||!!drag||!!dragX||!!dragY);
     try{renderer.render(world,camera)}catch{onError();return}
     if(!sent){sent=true;onReady()}
     if(index&&!calm&&!drag&&(!dragX&&!dragY||u<1))schedule();
   }
   function schedule(){if(!stopped&&!raf&&!document.hidden)raf=requestAnimationFrame(draw)}
   function size(){
    const w=host!.clientWidth,h=host!.clientHeight;if(!w||!h)return;
    const portrait=matchMedia("(max-width:760px) and (orientation:portrait)").matches;
    frameDisplay(camera,w/h,portrait);scale=displayScale(w/h,portrait);
    renderer.setPixelRatio(Math.min(Math.max(devicePixelRatio,1.25),cpu?1.45:2.25,Math.sqrt((cpu?2200000:5800000)/(w*h))));
    renderer.setSize(w,h,false);schedule()
   }
   ctrl.current={travel(id){
     const next=studioScenes.findIndex(s=>s.id===id);
     if(next===index)return;
     world.remove(bay);disposeTree(bay);
     index=next;bay=createDisplay(next);world.add(bay);
     t0=performance.now();dragX=dragY=0;schedule();
   },reset(){dragX=dragY=0;schedule()}};
   const observer=new ResizeObserver(size);observer.observe(host);size();
   canvas.onpointerdown=e=>{if(!dragX&&!dragY&&!calm)dragX=.27*Math.sin(.71*performance.now()*.001);drag={x:e.clientX,y:e.clientY,u:dragX,v:dragY};canvas.setPointerCapture(e.pointerId);canvas.style.cursor="grabbing"};
   canvas.onpointermove=e=>{if(!drag)return;
    dragX=THREE.MathUtils.clamp(drag.u+(e.clientX-drag.x)*.014,-Math.PI*5,Math.PI*5);
    dragY=THREE.MathUtils.clamp(drag.v+(e.clientY-drag.y)*.006,-1.15,1.35);
    schedule()
   };
   canvas.onpointerup=canvas.onpointercancel=()=>{drag=null;schedule();canvas.style.cursor="grab"};
   const keys=(e:KeyboardEvent)=>{
    if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Home"].includes(e.key))return;
    e.preventDefault();e.stopPropagation();
    if(e.key==="Home"){dragX=0;dragY=0}
    if(e.key==="ArrowLeft"||e.key==="ArrowRight")dragX+=e.key==="ArrowLeft"?-.25:.25;
    if(e.key==="ArrowUp"||e.key==="ArrowDown")dragY=THREE.MathUtils.clamp(dragY+(e.key==="ArrowUp"?-.18:.18),-1.15,1.35);
    schedule();
   };
   canvas.tabIndex=0;canvas.setAttribute("aria-label","Rotate the exhibit with arrow keys. Home resets the angle.");
   canvas.addEventListener("keydown",keys);
   const lost=(e:Event)=>{e.preventDefault();onError()};
   canvas.addEventListener("webglcontextlost",lost);
   document.addEventListener("visibilitychange",schedule);
   return ()=>{stopped=true;cancelAnimationFrame(raf);ctrl.current=null;observer.disconnect();document.removeEventListener("visibilitychange",schedule);canvas.removeEventListener("webglcontextlost",lost);canvas.removeEventListener("keydown",keys);disposeTree(world);env?.dispose();renderer.dispose();canvas.remove()}
 },[onReady,onError]);
 useEffect(()=>{ctrl.current?.travel(scene)},[scene]);
 useEffect(()=>{ctrl.current?.reset()},[resetKey]);
 return <div ref={mount} style={{position:"absolute",inset:0}} role="img" aria-label={"Walk through the gallery to "+SCENE_LABELS[scene]}/>;
}

// Only mounted after deliberate interaction. Keep the studio camera and the inline
// camera independent. Each inline view reuses the same detailed scene builders.
export function inspectProduct(host:HTMLElement,cell:number,point:{x:number;y:number}){
 const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:"low-power"});
 const world=new THREE.Scene(),camera=new THREE.PerspectiveCamera(33,1,.05,55);
 const bay=createDisplay(cell+1);
 const pivot=bay.getObjectByName("exhibit")!;
 if(cell===0){
   for(const side of [-1,1]){
    const panel=plane(.61,.405,canvasTexture(240,160,(c,w,h)=>{
     const ramp=c.createLinearGradient(0,0,w,h);
     ramp.addColorStop(0,side<0?"#106577":"#493776");ramp.addColorStop(1,"#0c1c33");
     roundedRect(c,1,1,w-2,h-2,22,ramp);
     c.lineWidth=3;c.strokeStyle=side<0?"#76eaea":"#ceacff";c.stroke();
     if(side<0){
      for(let b=0;b<5;b++){
       const height=[34,58,48,84,113][b];
       roundedRect(c,29+b*39,135-height,22,height,6,"#89f7db");
      }
     }else{
      c.beginPath();c.moveTo(19,115);
      c.bezierCurveTo(81,112,63,49,122,77);c.bezierCurveTo(160,98,180,43,216,31);
      c.strokeStyle="#e0caff";c.lineWidth=7;c.stroke();
      c.beginPath();c.arc(216,31,9,0,Math.PI*2);c.fillStyle="white";c.fill();
     }
    }),side*1.35,side<0?-.32:.39,.045);
    (panel.material as THREE.MeshBasicMaterial).transparent=true;
    panel.rotation.y=-side*.19;panel.rotation.z=side*.065;
    pivot.add(panel);
   }
 }
 const group=new THREE.Group();
 const bounds=new THREE.Box3().setFromObject(pivot,true);
 const center=bounds.getCenter(new THREE.Vector3()),size=bounds.getSize(new THREE.Vector3());
 pivot.position.sub(center);
 group.add(pivot);disposeTree(bay);
 const key=new THREE.DirectionalLight(0xffe2c8,2.2);key.position.set(4,6,7);
 const rim=new THREE.DirectionalLight(0xaaaaff,3);rim.position.set(-5,4,-3);
 world.add(group,key,rim,new THREE.HemisphereLight(0xf2f6ff,0x8693bb,1.25));
 const fill=new THREE.DirectionalLight(0xb6e2ff,1.25);
 fill.position.set(-4,2,4);world.add(fill);
 const materials=new Set<THREE.MeshStandardMaterial>();
 pivot.traverse(o=>{
   if(o instanceof THREE.Mesh&&o.material instanceof THREE.MeshStandardMaterial)materials.add(o.material);
 });
 for(const m of materials)m.metalness*=.38;
 function resize(){
   const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);
   camera.aspect=w/h;camera.updateProjectionMatrix();
   camera.position.z=Math.max(size.y,size.x/camera.aspect)*1.91+size.z*.38;
   renderer.setPixelRatio(Math.min(2.25,Math.max(1.5,devicePixelRatio||1),Math.sqrt(1900000/(w*h))));
   renderer.setSize(w,h,false);
 }
 resize();
 const observer=new ResizeObserver(resize);observer.observe(host);
 const canvas=renderer.domElement;
 let frame=0,last=-100,x=0,y=0;
 const start=performance.now();
 function draw(now:number){
   frame=requestAnimationFrame(draw);
   if(now-last<30||document.hidden)return;
   last=now;
   const t=(now-start)*.001;
   x+=(point.x-x)*.12;y+=(point.y-y)*.12;
   group.rotation.set(.13+y*.24,-.18+Math.sin(t*1.3)*.48+x*.83,0);
   renderer.render(world,camera);
 }
 draw(start);
 host.appendChild(canvas);host.parentElement?.classList.add("model-ready");
 return ()=>{
  cancelAnimationFrame(frame);observer.disconnect();canvas.remove();
  host.parentElement?.classList.remove("model-ready");
  disposeTree(world);renderer.dispose();renderer.forceContextLoss();
 };
}
