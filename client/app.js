
let GD = {}//global
let socket = null;
let DATA = null;
let INPUT = null;
let MDown = 0;
let GID = 0;
let CX = 0;//camera target
let CY = 0;
let PTX = 0;
let PTY = 0;
let MYSnakeH = null;
let MYSnakeID = -1;
let DEBUG = false;
//*********************************************************************************************************************************************
//*********************************************************************************************************************************************
//function MathLerp(start, end, amt) { return (1-amt)*start+amt*end }
function MathLerp(a, b, t) { return a + (b - a) * t; }

function RandInt(n) { return Math.floor(Math.random() * n); }

//*********************************************************************************************************************
//*********************************************************************************************************************
function rotate_by_pivot (px,py,pr,ox,oy){//sets location by rotating around a different pivot point
    //pr = exports.NormalizeDegrees(pr);
    //var c_ = Math.cos(exports.degToRad(pr));
    //var s_ = Math.sin(exports.degToRad(pr));
    let c_ = Math.cos(pr);//use radians
    let s_ = Math.sin(pr);
    let x = px + ((ox * c_) - (oy * s_));
    let y = py + ((oy * c_) + (ox * s_));
    return [x, y];
}
//*********************************************************************************************************************
//*********************************************************************************************************************
function Process(dt){
    for (let key in Objects)
    {
        if(Objects.hasOwnProperty(key)) {
            let obj = Objects[key];
            //obj.rotation += 0.01; // Rotate the square
        }
    }

    // Get the global mouse position
    const pos = PIXIApp.renderer.events.pointer.global;
    let mx = Math.floor(pos.x)
    let my = Math.floor(pos.y)

    //Update Objects to tx/ty
    let id, obj;
    for (id in OBJS.dynamics) {
        if (OBJS.dynamics.hasOwnProperty(id)) {
            obj = OBJS.dynamics[id];
            obj.x = MathLerp(obj.x, obj.tx, LERPP);
            obj.y = MathLerp(obj.y, obj.ty, LERPP);
            //if(obj.TYPE > 8){ obj.angle += obj.SPIN; }
        }
    }

    for (id in OBJS.units) {
        if (OBJS.units.hasOwnProperty(id)) {
            obj = OBJS.units[id];
            obj.x = MathLerp(obj.x, obj.tx, LERPP);
            obj.y = MathLerp(obj.y, obj.ty, LERPP);
            if(obj.EYES !== null){ obj.EYES.x = obj.x; obj.EYES.y = obj.y; }
            let offset = obj.width/4;
            obj.onViewUpdate();
            if(obj.EYES1 !== null){
                let rxy = rotate_by_pivot (obj.x,obj.y,obj.rotation,obj.width/4,-obj.width/6);
                obj.EYES1.x = rxy[0];//obj.x + Math.cos(obj.rotation - 0.85) * obj.width/2 * 0.60;
                obj.EYES1.y = rxy[1];//obj.y + Math.sin(obj.rotation - 0.85) * obj.height/2 * 0.60;
                if(INPUT){
                    obj.EYES1.rotation = Math.atan2(-INPUT[1],-INPUT[0]);
                }
                obj.EYES1.onViewUpdate();

            }
            if(obj.EYES2 !== null){
                let lxy = rotate_by_pivot (obj.x,obj.y,obj.rotation,obj.width/4,obj.width/6);
                obj.EYES2.x = lxy[0];//obj.x + Math.cos(obj.rotation - 0.85) * obj.width/2 * 0.60;
                obj.EYES2.y = lxy[1];//obj.y + Math.sin(obj.rotation - 0.85) * obj.height/2 * 0.60;
                if(INPUT) {
                    obj.EYES2.rotation = Math.atan2(-INPUT[1], -INPUT[0]);
                }
                obj.EYES2.onViewUpdate();
            }

            obj.GLOW.x = obj.x;
            obj.GLOW.y = obj.y;
        }
    }

    //Clean up removed Ids
    if(DATA){
        CleanGroupObj(OBJS.dynamics, DATA.dynamics);
        CleanGroupObj(OBJS.units, DATA.units);
    }
    //PIXICam.x++
    //PIXICam.x = MathLerp(PIXICam.x, CX , 0.1);
    //PIXICam.y = MathLerp(PIXICam.y, CY , 0.1);
    PIXICam.pivot.x = MathLerp(PIXICam.pivot.x, PTX, 0.1);
    PIXICam.pivot.y = MathLerp(PIXICam.pivot.y, PTY, 0.1);
    PIXICam.x = PIXIApp.screen.width / 2;
    PIXICam.y = PIXIApp.screen.height / 2;

    //console.log(CX);
    //CX = -obj[1] + PIXIApp.screen.width / 2;
    //CY = -obj[2] + PIXIApp.screen.height / 2;

    //PIXICam.x = -player.x + app.screen.width / 2;
    //PIXICam.y = -player.y + app.screen.height / 2;

    let btk = 1024;//70;//background tilesize
    let vx = PIXICam.pivot.x - ViewW/2;
    let vy = PIXICam.pivot.y - ViewH/2;
    let ox = Math.floor(vx / btk);
    let oy = Math.floor(vy / btk);

    //PIXITiledBK.tilePosition.x = PIXICam.x;//-PIXICam.left;
    //PIXITiledBK.tilePosition.y = PIXICam.y;//-PIXICam.top;
    PIXITiledBK.tilePosition.x = (ox * btk) - vx;//-PIXICam.left;
    PIXITiledBK.tilePosition.y = (oy * btk) - vy;//-PIXICam.top;
    PIXITiledBK.x = PIXICam.pivot.x - ViewW/2;//PIXICam.left;
    PIXITiledBK.y = PIXICam.pivot.y - ViewH/2;//PIXICam.top;
    //PIXITiledBK.width = innerWidth / PIXICam.scale.x;
    //PIXITiledBK.height = innerHeight / PIXICam.scale.y;
    //console.log([PIXICam.x, PIXICam.pivot.x, PTX, (PIXICam.pivot.x - PTX)])
}
//---------------------------------------------------------------------------------------------------------------------------------------------
//---------------------------------------------------------------------------------------------------------------------------------------------
function CleanGroupObj(Group, sGroup){

    //auto clean up removed units
    let remove =  [];
    for (let uid in Group) {
        if (Group.hasOwnProperty(uid)) { if(sGroup.hasOwnProperty(parseInt(uid)) === false){ remove.push(uid); } }
    }
    for(let i=0; i< remove.length; i++){
        let kk = remove[i];
        let obj = Group[kk];
        if (obj.parent) { obj.parent.removeChild(obj);}
        if(obj.hasOwnProperty("EYES")){ if(obj.EYES !== null){ obj.EYES.destroy();} }//Units have eyes somtimes
        if(obj.hasOwnProperty("EYES1")){ if(obj.EYES1 !== null){ obj.EYES1.destroy();} }//Units have eyes somtimes
        if(obj.hasOwnProperty("EYES2")){ if(obj.EYES2 !== null){ obj.EYES2.destroy();} }//Units have eyes somtimes
        if(obj.hasOwnProperty("GLOW")){//units have glow
            obj.GLOW.destroy();
        }

        obj.destroy();
        delete Group[kk];//remove
    }
}
//*********************************************************************************************************************
//*********************************************************************************************************************
function rgbToHex(r, g, b) {
    const toHex = (c) => c.toString(16).padStart(2, '0');
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}
//*********************************************************************************************************************
//*********************************************************************************************************************
function adjustBrightnessRGB(r, g, b, amount) {
    // Increase or decrease each component by 'amount'
    let newR = r + amount;
    let newG = g + amount;
    let newB = b + amount;

    // Clamp values to 0-255 range
    newR = Math.min(255, Math.max(0, newR));
    newG = Math.min(255, Math.max(0, newG));
    newB = Math.min(255, Math.max(0, newB));

    return rgbToHex(newR, newG, newB);//{ r: newR, g: newG, b: newB };
}
//*********************************************************************************************************************
//*********************************************************************************************************************
function onUpdate(pid, x, y, d){
    DATA = d;//SAVE
    let obj, id;
    let fspeed = 0.1;

    //MATCH SERVER COLORS
    let COLORS =  [
        rgbToHex(255, 255, 255), // original white
        rgbToHex(255, 182, 193), // light pink
        rgbToHex(173, 216, 230), // light blue
        rgbToHex(144, 238, 144), // light green
        rgbToHex(255, 218, 185), // peach
        rgbToHex(221, 160, 221), // plum
        rgbToHex(255, 255, 224), // light yellow
        rgbToHex(176, 196, 222), // light steel blue
        rgbToHex(255, 192, 203), // pink
        rgbToHex(152, 251, 152)  // pale green
    ];
    let COLORS_RGB =  [
        [255, 255, 255], // original white
        [255, 182, 193], // light pink
        [173, 216, 230], // light blue
        [144, 238, 144], // light green
        [255, 218, 185], // peach
        [221, 160, 221], // plum
        [255, 255, 224], // light yellow
        [176, 196, 222], // light steel blue
        [255, 192, 203], // pink
        [152, 251, 152]  // pale green
    ];

    for (id in d.dynamics) {
        if (d.dynamics.hasOwnProperty(id)) {
            obj = d.dynamics[id];
            if (OBJS.dynamics.hasOwnProperty(id)) {
                let fObj = OBJS.dynamics[id];
                fObj.tx = obj[1]; fObj.ty = obj[2];
                fObj.width = obj[5]; fObj.height = obj[6];

                //fade in / out
                if(fObj.ADIR === 0){ fObj.alpha -= fspeed; if(fObj.alpha < 0.2){fObj.alpha = 0.2; fObj.ADIR = 1;} }
                else { fObj.alpha += fspeed; if(fObj.alpha > 1){fObj.alpha = 1; fObj.ADIR = 0;} }

            }
            else {
                //console.log('CreateCircle ' + obj[0])
                //console.log(obj)
                //OBJS.dynamics[id] = GFX.add.image(obj[1], obj[2], 'd' + obj[0]);//type
                OBJS.dynamics[id] = CreateCircle(texture1, obj[1], obj[2], obj[3], 1);
                //let COLORS =  ["f5e0dc", "f2cdcd", "f5c2e7", "cba6f7", "f38ba8", "eba0ac", "fab387", "f9e2af",
                    //"a6e3a1", "94e2d5", "89dceb", "74c7ec", "89b4fa", "b4befe"];
                //COLORS = ['EAB999', '00ff88', 'ff4400', '0088ff', 'aa44ff', 'ffaa00']
                //sprite.alpha = 0.5;

                //{ name: 'Classic', color:  },                { name: 'Neon', color: '#00ff88' },                { name: 'Fire', color: '#ff4400' },
                //{ name: 'Ocean', color: '#0088ff' },                { name: 'Purple', color: '#aa44ff' },                { name: 'Gold', color: '#ffaa00' }

                OBJS.dynamics[id].tint = COLORS[RandInt(COLORS.length - 1)];//rgbToHex(RandInt(256), RandInt(256), RandInt(256));
                OBJS.dynamics[id].tx = obj[1];
                OBJS.dynamics[id].ty = obj[2];
                OBJS.dynamics[id].width = obj[5]
                OBJS.dynamics[id].height = obj[6];
                OBJS.dynamics[id].TYPE = obj[0];
                OBJS.dynamics[id].alpha = 0.5
                OBJS.dynamics[id].ADIR = RandInt(1);

                //Always glow
                //OBJS.dynamics[id].filters = [PIXICam.GLOW_FILTER];//ON GLOW

                //OBJS.dynamics[id].filters = [new PIXI.filters.BlurFilter(5)]; // Adjust blur amount
                //OBJS.dynamics[id].blendMode = PIXI.BLEND_MODES.ADD;
                //if(obj[0] < 7){ OBJS.dynamics[id].depth = 1; }
                //else {OBJS.dynamics[id].depth = 2;}
            }
        }
    }
    let gspeed = 0.1;
    // Build snake groups for rope rendering
    const groups = {};
    for (id in d.units) {
        if (d.units.hasOwnProperty(id)) {
            obj = d.units[id];
            // indices: [type,x,y,z,r,w,h,radius,angle,hp,max_hp,tx,ty,color,isLead,boost,bright,owner,linkIndex]
            const owner = obj[17] !== undefined ? obj[17] : -1;
            const isHead = obj[14] === 1;
            if(owner !== -1){
                if(!groups[owner]){ groups[owner] = []; }
                groups[owner].push(obj);
            }
            if (OBJS.units.hasOwnProperty(id)) {
                let aObj = OBJS.units[id];
                aObj.tx = obj[1];
                aObj.ty = obj[2];
                aObj.width = obj[5];
                aObj.height = obj[6];
                aObj.rotation = obj[8];
//                aObj.rotation = obj[8] +  0.785398  * 2;

                if(aObj.EYES !== null){ aObj.EYES.width = obj[5]; aObj.EYES.height = obj[6]; aObj.EYES.rotation = obj[8];}
                if(aObj.EYES1 !== null){ aObj.EYES1.width = obj[5]; aObj.EYES1.height = obj[6]; aObj.EYES1.rotation = obj[8];}
                if(aObj.EYES2 !== null){ aObj.EYES2.width = obj[5]; aObj.EYES2.height = obj[6]; aObj.EYES2.rotation = obj[8];}

                aObj.GLOW.width = obj[5] * 2;
                aObj.GLOW.height = obj[6] * 2;
                aObj.GLOW.rotation = obj[8];

                if(obj[15] === 1){// && aObj.filters === null){
//                    aObj.filters = [PIXICam.GLOW_FILTER];//ON GLOW
                    //console.log("ON")
                    //fade in / out GLOW
                    aObj.GLOW.visible = true;
                    aObj.GLOW.alpha = 1;
                    aObj.GLOW.tint = aObj.tint;
                    if(aObj.GLOW_DIR === 0){
                        //aObj.GLOW.alpha -= gspeed;
                        //if(aObj.GLOW.alpha < 0.5){aObj.GLOW.alpha = 0.5; aObj.GLOW_DIR = 1;}
                    }
                    else {
                        //aObj.GLOW.alpha += gspeed;
                        //if(aObj.GLOW.alpha > 1){aObj.GLOW.alpha = 1; aObj.GLOW_DIR = 0;}
                    }

                    //aObj.alpha = (10 - obj[16]) * 0.2;
                    //console.log(aObj.alpha)
                    let cc = COLORS_RGB[obj[13]]
                    let vc = obj[16];
                    if(obj[16] === 0){vc = 10;}
                    if(obj[16] === 1){vc = 9;}
                    if(obj[16] === 2){vc = 8;}
                    if(obj[16] === 3){vc = 7;}
                    if(obj[16] === 4){vc = 6;}
                    aObj.tint = adjustBrightnessRGB(cc[0], cc[1], cc[2], vc * 5 - 50);
                    //console.log(obj[16])
                    //let aff = aObj.GLOW.alpha * 255;
                    //aObj.tint = rgbToHex(aff, aff, aff );

                }
                if(obj[15] === 0){// && aObj.filters !== null){
//                    aObj.filters = null;//OFF
                    //console.log("OFF")
                    //aObj.GLOW.alpha = 0;
                    if(aObj.tint !== aObj.COLOR){aObj.tint = aObj.COLOR;}
                    aObj.GLOW.visible = false;
                    //aObj.alpha = 1;//reset
                }

                //console.log(obj[8] - 0.785398  * 2);//45 degrees
                //let degrees = obj[8] * (180 / Math.PI)

                if(id === pid.toString()){

                    //console.log(degrees)
                    // Move the camera to center on a specific point (e.g., player's position)
                    // You'll need to offset by half the screen dimensions to truly center
                    //CX = -obj[1] + PIXIApp.screen.width / 2;
                    //CY = -obj[2] + PIXIApp.screen.height / 2;
                    //CX = obj[1];
                    //CY = obj[2];
                    CX = -obj[1] + PIXIApp.screen.width / 2;
                    CY = -obj[2] + PIXIApp.screen.height / 2;
                    PTX = obj[1];
                    PTY = obj[2];
                    MYSnakeH = obj;
                    MYSnakeID = pid.toString()

                    //console.log([CX, CY]);
                }


            }
            else {
                //console.log('CreateCircle ' + obj[0])
                //console.log(obj)
                //OBJS.units[id] = GFX.add.image(obj[1], obj[2], 'd' + obj[0]);//type
                let UOBJ;
                if(obj[14] === 1){//Head/Eyes
                    UOBJ = CreateCircle(texture_h, obj[1], obj[2], obj[3], 1);
                    if(id === pid.toString()){//Extra Glow etc
                        UOBJ.EYES = null;
                        UOBJ.EYES1 = CreateCircle(tex_eye, obj[1], obj[2], obj[3] + 1, 1);
                        UOBJ.EYES1.width = obj[5]; UOBJ.EYES1.height = obj[6];
                        UOBJ.EYES2 = CreateCircle(tex_eye, obj[1], obj[2], obj[3] + 1, 1);
                        UOBJ.EYES2.width = obj[5]; UOBJ.EYES2.height = obj[6];
                    }
                    else {
                        UOBJ.EYES1 = null; UOBJ.EYES2 = null;//non player
                        UOBJ.EYES = CreateCircle(texture0, obj[1], obj[2], obj[3] + 1, 1);
                        UOBJ.EYES.width = obj[5];
                        UOBJ.EYES.height = obj[6];
                    }
                }
                else {
                    UOBJ = CreateCircle(texture4, obj[1], obj[2], obj[3], 1);
                    UOBJ.EYES = null; UOBJ.EYES1 = null; UOBJ.EYES2 = null;
                }

                UOBJ.GLOW = CreateCircle(tex_glow, obj[1], obj[2], obj[3] - 1, 1);
                UOBJ.GLOW.alpha = 0.5;
                UOBJ.GLOW_DIR = 0;//RandInt(1);
                UOBJ.GLOW.width = obj[5] * 2;
                UOBJ.GLOW.height = obj[6] * 2;
                UOBJ.GLOW.rotation = obj[8];
                UOBJ.GLOW.alpha = 0;

                //let COLORS =  ["f5e0dc", "f2cdcd", "f5c2e7", "cba6f7", "f38ba8", "eba0ac", "fab387", "f9e2af",
                    //"a6e3a1", "94e2d5", "89dceb", "74c7ec", "89b4fa", "b4befe"];
                UOBJ.tint = COLORS[obj[13]];//index based
                UOBJ.COLOR = UOBJ.tint;//Save Base color
                //COLORS[RandInt(COLORS.length - 1)];//rgbToHex(RandInt(256), RandInt(256), RandInt(256));

                UOBJ.tx = obj[1];
                UOBJ.ty = obj[2];
                UOBJ.width = obj[5];
                UOBJ.height = obj[6];
                UOBJ.TYPE = obj[0];
                UOBJ.rotation = obj[8];

                OBJS.units[id] = UOBJ;//save
                //if(obj[0] < 7){ OBJS.units[id].depth = 1; }
                //else {OBJS.units[id].depth = 2;}
            }
        }
    }

    // Apply enhanced rope rendering per snake group
    for (let headId in groups) {
        if (groups.hasOwnProperty(headId)) {
            const units = groups[headId];
            if(!snakeViews[headId]){
                console.log('Creating new SnakeView for headId:', headId);
                snakeViews[headId] = new SnakeView(PIXICam, {
                    bodyStrip: tex_body_strip || texture4,
                    segment: tex_segment || texture4,
                    head: texture_h,
                    eye: tex_eye
                });
                
                // Add visual enhancements for Roblox-like appearance
                const snakeView = snakeViews[headId];
                
                // Enhanced rope with better visual properties
                snakeView.rope.blendMode = PIXI.BLEND_MODES.NORMAL;
                snakeView.rope.alpha = 0.95;
                
                // Add subtle glow effect to player's snake head for better visibility
                if (headId === pid.toString()) {
                    snakeView.head.filters = [
                        new PIXI.filters.GlowFilter({
                            distance: 15,
                            outerStrength: 0.5,
                            innerStrength: 0,
                            color: 0xFFFFFF,
                            quality: 0.1
                        })
                    ];
                }
            }
            snakeViews[headId].updateFromUnits(units);
        }
    }

    //Debug
    //PIXIGfx.clear();
    if(DEBUG){
        DrawDebugRect(d.dynamics)
        DrawDebugRect(d.units)

        let CellSize = 256;//Match server
//        PIXIGfx.lineStyle(2, 0x00FF00); // 2px red border
        //let vwh = (CellSize * 2) + CellSize;
        //PIXIGfx.drawRect(PTX - vwh/2,PTY - vwh/2, vwh, vwh);
        //PIXIGfx.drawRect((PIXIApp.screen.width / 2) - vwh/2,(PIXIApp.screen.height / 2) - vwh/2, vwh, vwh);

    }

    //Bounds Always
    //PIXIGfx.lineStyle(1024, 0x800000); // 2px red border
    //PIXIGfx.drawRect(-512,-512, MapWH+1024, MapWH+1024);
    //PIXIGfx.lineStyle(50, 0xFF0000); // 2px red border
    //PIXIGfx.drawRect(0,0, MapWH, MapWH);

    //PIXIGfx.circle(MapWH/2,MapWH/2,MapWH/2).fill(0xFF0000).lineStyle(50)


}
//*********************************************************************************************************************
//*********************************************************************************************************************
async function GameStart(){
    console.log('Starting game...');
    try {
        console.log('Loading GFX assets...');
        await GFXLoadAssets();
        console.log('Setting up GFX...');
        await SetupGFX();
        console.log('Setting up WebSocket...');
        SetupWS();
        console.log('Game started successfully!');
    } catch (error) {
        console.error('Error starting game:', error);
    }
}
//*********************************************************************************************************************
//*********************************************************************************************************************
function slitherPredict (x, y, tx, ty, angle, boost) {
    //let head = obj.parts[0];
    //unit.tx = unit.x - tx;//offset direction
    //unit.ty = unit.y - ty;//offset direction

    // 1. Calculate the target angle based on the target (e.g., mouse position)
    let deltaX = tx - x;
    let deltaY= ty - y;
    let targetAngle = Math.atan2(deltaY, deltaX);

    // 2. Smoothly rotate the obj towards the target angle
    let angleDifference = targetAngle - angle;
    // Normalize angleDifference to be within -PI to PI
    if (angleDifference > Math.PI) angleDifference -= 2 * Math.PI;
    if (angleDifference < -Math.PI) angleDifference += 2 * Math.PI;

    // Apply a rotation speed to gradually turn the obj
    let rotationSpeed = 0.2//0.05; // Adjust as needed
    angle += angleDifference * rotationSpeed;

    // 3. Update the obj head's position based on its current angle and speed
    if(boost === 0){
        x += Math.cos(angle) * 7;//obj.speed;
        y += Math.sin(angle) * 7;//obj.speed;
    }
    else {
        x += Math.cos(angle) * (7 * 2.5);//this.fastSpeed;
        y += Math.sin(angle) * (7 * 2.5);//this.fastSpeed;
    }
    return [x,y];
    //console.log([obj.x, obj.tx, obj.y, obj.ty, obj.angle]);

    //tail parts
    //this.moveTo(obj);
}

//*********************************************************************************************************************
//*********************************************************************************************************************
function FixedUpdate(dt){
/*
    if(MYSnakeH !== null){
        let d = MYSnakeH;
        let pxy = slitherPredict(d[1], d[2], d[11], d[12], d[8], MDown);
        console.log("Predict! Fixed " +  MYSnakeID)
        if (OBJS.units.hasOwnProperty(MYSnakeID)) {
            let obj = OBJS.units[MYSnakeID];
            //console.log([OBJS.units[MYSnakeID].x, OBJS.units[MYSnakeID].y, pxy[0], pxy[1]])
            obj.tx = pxy[0];//estimate location
            obj.ty = pxy[1];
            //obj.x = MathLerp(obj.x, obj.tx, LERPP);
            //obj.y = MathLerp(obj.y, obj.ty, LERPP);

        }

    }

 */
}
//*********************************************************************************************************************
//*********************************************************************************************************************
//Match Server side
const fixedUpdateInterval = 1000 / 40//60; // 60 fixed updates per second
let accumulator = 0;
let lastUpdateTime = performance.now();

//*********************************************************************************************************************
//*********************************************************************************************************************
/*
function gameLoop(currentTime) {
    const deltaTime = currentTime - lastUpdateTime;
    lastUpdateTime = currentTime;
    accumulator += deltaTime;

    // Fixed Update Loop
    while (accumulator >= fixedUpdateInterval) {
        // Perform physics calculations, fixed-step animations, etc.
        // Example: updatePhysics();

        //FixedUpdate(accumulator);
        accumulator -= fixedUpdateInterval;
    }

    // Variable Update / Rendering
    // Example: renderScene();

    requestAnimationFrame(gameLoop);
}*/

//Not needed, this is fixed Server side
//requestAnimationFrame(gameLoop);
//*********************************************************************************************************************
//*********************************************************************************************************************
let canvas, ctx;
$(document).ready(function() {

    canvas = document.getElementById('gameCanvas');
    ctx = canvas.getContext('2d');

    ctx.fillStyle = '#RRGGBB'; // Replace RRGGBB with your desired hex color code
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    generateBackgroundSpots();
    drawBackground();
    const c = getRandomVibrantColor();
    let ss =  new Snake(600, 256, c); // used ONLY for drawing reference defaults
    ss.draw(ctx);

    let f = new Food(50,50)
    f.draw()

    $("#bstart").click(async function () {
        await GameStart();
        $("#startup").hide();
        $("#gameCanvas").hide();

    });

});