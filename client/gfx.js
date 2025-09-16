const PIXI = window.PIXI;
const PIXI_VP = window.PIXI_VIEW_PORT;

let ViewW = 2048;
let ViewH = 2048;
let MapWH = 10000;

let PIXIApp = null;
let PIXICam = null;
let PIXIGfx = null;
let PIXITiledBK = null;
let PIXI_Viewport = null;

let Objects = {}
let OBJS = { units:{}, dynamics:{}, statics:{}}
let texture_h, texture0, texture1, texture2, texture3, texture4, texture_bk;
let tex_eye;
let tex_glow;
let LERPP = 0.2;
let snakeViews = {};// headId -> SnakeView
let tex_body_strip, tex_segment;
//*********************************************************************************************************************
//*********************************************************************************************************************
function CreateCircle(texture,  x, y, z, scale=1, rot=0){
    GID++;
    const sprite = new PIXI.Sprite(texture);
    sprite.position.set(x, y); // Set x and y coordinates
    sprite.anchor.set(0.5); // Set anchor point to the center for rotation/scaling around the center
    sprite.scale.set(scale); // Double the size
    sprite.rotation = rot;//Math.PI / 4; // Rotate 45 degrees
    sprite.zIndex = z; // Lower zIndex
    //PIXIApp.stage.addChild(sprite);
    PIXICam.addChild(sprite);

    sprite.REMOVE = 0;//flag to remove
    return sprite;
}
//*********************************************************************************************************************
//*********************************************************************************************************************
function DrawDebugRect(objs){
    for (let id in objs) {
        if (objs.hasOwnProperty(id)) {
            let obj = objs[id];
            //OBJS.units[id].tx = obj[1];
            //OBJS.units[id].ty = obj[2];
            //OBJS.units[id].width = obj[4];
            //OBJS.units[id].height = obj[5];

            //PIXIGfx.lineStyle(1, 0xFF0000); // 2px red border
            //PIXIGfx.setStrokeStyle(1, 0xFF0000); // 2px red border
            let x = obj[1] - (obj[5]/2);//centered box
            let y = obj[2] - (obj[6]/2);
            //PIXIGfx.drawRect(x,y, obj[5], obj[6]);
//            PIXIGfx.Circle(obj[1], obj[2], obj[7]).stroke(0xFF0000).setStrokeStyle(1)
            ;//radius
        }
    }

}

//*********************************************************************************************************************
////https://github.com/pixijs/pixijs/discussions/8102
//*********************************************************************************************************************
function fitFIX(center, stage, screenWidth, screenHeight, virtualWidth, virtualHeight) {
    stage.scale.x = screenWidth / virtualWidth
    stage.scale.y = screenHeight / virtualHeight

    if (stage.scale.x < stage.scale.y) {
        stage.scale.y = stage.scale.x
    } else {
        stage.scale.x = stage.scale.y
    }

    const virtualWidthInScreenPixels = virtualWidth * stage.scale.x
    const virtualHeightInScreenPixels = virtualHeight * stage.scale.y
    const centerXInScreenPixels = screenWidth * 0.5;
    const centerYInScreenPixels = screenHeight * 0.5;

    if (center) {
        stage.position.x = centerXInScreenPixels;
        stage.position.y = centerYInScreenPixels;
    } else {
        stage.position.x = centerXInScreenPixels - virtualWidthInScreenPixels * 0.5;
        stage.position.y = centerYInScreenPixels - virtualHeightInScreenPixels * 0.5;
    }
}
//*********************************************************************************************************************
//*********************************************************************************************************************
//window.onresize = () => {
    //PIXIApp.renderer.resize(pixiDiv.clientWidth, pixiDiv.clientHeight)
    //fitFIX(true, PIXIApp.stage, pixiDiv.clientWidth, pixiDiv.clientHeight, this.virtual_w, this.virtual_h)
    //let pixiDiv = PIXIApp.canvas;
    //PIXIApp.renderer.resize(pixiDiv.clientWidth, pixiDiv.clientHeight)
    //fitFIX(true, PIXIApp.stage, pixiDiv.clientWidth, pixiDiv.clientHeight, 1024, 1024)

//}
//*********************************************************************************************************************
//*********************************************************************************************************************
async function GFXLoadAssets(){
	// Enhanced texture loading with better error handling and fallbacks
	try {
		texture_h = await PIXI.Assets.load('img/ch.png');//Head
		texture_h.scaleMode = PIXI.SCALE_MODES.LINEAR; // Better scaling
	} catch(e) { 
		console.warn('Failed to load head texture, using fallback');
		texture_h = PIXI.Texture.WHITE; 
	}
	
	try {
		texture0 = await PIXI.Assets.load('img/c0.png');//Eyes
		texture0.scaleMode = PIXI.SCALE_MODES.LINEAR;
	} catch(e) { texture0 = PIXI.Texture.WHITE; }
	
	try {
		tex_eye = await PIXI.Assets.load('img/c0b.png');//eyes for player
		tex_eye.scaleMode = PIXI.SCALE_MODES.LINEAR;
	} catch(e) { tex_eye = PIXI.Texture.WHITE; }
	
	try {
		texture1 = await PIXI.Assets.load('img/c1.png');
		texture1.scaleMode = PIXI.SCALE_MODES.LINEAR;
	} catch(e) { texture1 = PIXI.Texture.WHITE; }
	
	try {
		texture2 = await PIXI.Assets.load('img/c2.png');
		texture2.scaleMode = PIXI.SCALE_MODES.LINEAR;
	} catch(e) { texture2 = PIXI.Texture.WHITE; }
	
	try {
		texture3 = await PIXI.Assets.load('img/c3.png');
		texture3.scaleMode = PIXI.SCALE_MODES.LINEAR;
	} catch(e) { texture3 = PIXI.Texture.WHITE; }
	
	try {
		texture4 = await PIXI.Assets.load('img/c4.png');
		texture4.scaleMode = PIXI.SCALE_MODES.LINEAR;
	} catch(e) { texture4 = PIXI.Texture.WHITE; }
	
	try {
		texture_bk = await PIXI.Assets.load('img/bk.png');
		texture_bk.scaleMode = PIXI.SCALE_MODES.LINEAR;
	} catch(e) { texture_bk = PIXI.Texture.WHITE; }
	
	try {
		tex_glow = await PIXI.Assets.load('img/c4g.png');
		tex_glow.scaleMode = PIXI.SCALE_MODES.LINEAR;
	} catch(e) { tex_glow = PIXI.Texture.WHITE; }
	
	// Enhanced high-res texture loading with multiple fallback options
	try { 
		tex_body_strip = await PIXI.Assets.load('img/snake_awesome_body.png'); 
		tex_body_strip.scaleMode = PIXI.SCALE_MODES.LINEAR;
		console.log('Loaded high-res body strip texture');
	} catch(e) { 
		try { 
			tex_body_strip = await PIXI.Assets.load('img/snake_main.png'); 
			tex_body_strip.scaleMode = PIXI.SCALE_MODES.LINEAR;
		} catch(e2) { 
			tex_body_strip = texture4; 
			console.warn('Using fallback body texture');
		}
	}
	
	try { 
		tex_segment = await PIXI.Assets.load('img/snake_awesome_body.png'); 
		tex_segment.scaleMode = PIXI.SCALE_MODES.LINEAR;
		console.log('Loaded high-res segment texture');
	} catch(e) { 
		try { 
			tex_segment = await PIXI.Assets.load('img/snake_main.png'); 
			tex_segment.scaleMode = PIXI.SCALE_MODES.LINEAR;
		} catch(e2) { 
			tex_segment = texture4; 
			console.warn('Using fallback segment texture');
		}
	}
}
//*********************************************************************************************************************
//*********************************************************************************************************************
function onResize() {
    const screenWidth = window.innerWidth;
    const screenHeight = window.innerHeight;

    fitFIX(true, PIXICam, screenWidth, screenHeight, 1024, 1024)

    if(PIXICam){
        //PIXICam.resize(screenWidth, screenHeight); // Update the viewport's size
        //PIXICam.fit(); // Re-apply fitting to the content

    }
    //PIXICam.fit();
    if(PIXI_Viewport){
        //PIXIApp.width = screenWidth;
        //PIXIApp.height = screenHeight;

        //PIXI_Viewport.resize(screenWidth, screenHeight); // Update the viewport's size
        //PIXI_Viewport.fit(); // Re-apply fitting to the content

        //PIXI_Viewport.x = window.innerWidth /2
        //PIXI_Viewport.y = window.innerHeight /2

        //PIXI_Viewport.x = PIXIApp.width / 2;
        //PIXI_Viewport.y = PIXIApp.height / 2;
        //PIXI_Viewport.pivot.x = 0;
        //PIXI_Viewport.pivot.y = 0;


    }
}


function onResizeOLD() {
    //let ww = Math.ceil(window.innerWidth);
    //let hh = Math.ceil(window.innerHeight);
    //$("#pixi-container").width(ww).height(hh);
    //if (ww != lww || hh != lhh) {
        //let lww = ww;
        //let lhh = hh;

        //pixi-container
        //document.getElementById("pixi-container")
        //svl_bg.style.width = ww + "px";
        //svl_bg.style.height = hh + "px";
    //...
        //if (ggl) if (app.renderer) app.renderer.resize(ww, hh);
    //}
    //console.log("RESIZE PIXI")
}
//window.onresize = function() { resize() };


//app = new PIXI.Application({
    //background: "#202020",
    //resizeTo: window,
    //antialias: true
//});
//*********************************************************************************************************************
//*********************************************************************************************************************
async function SetupGFX(){
    console.log('Setting up GFX...');
    console.log('PIXI available:', typeof PIXI);
    console.log('PIXI.Application available:', typeof PIXI.Application);
    
    // 1. Create a PixiJS Application
    //PIXIApp = new PIXI.Application();
    //await PIXIApp.init({ background: "#1099bb", resizeTo: window });

    // Append the application canvas to the document body
    //document.getElementById("pixi-container")!.appendChild(app.canvas);

    window.addEventListener('resize', onResize);
//    window.addEventListener('resize', onResize);

    console.log('Initializing PIXI Application...');
    try {
        PIXIApp = new PIXI.Application();
        await PIXIApp.init({
            preference: 'webgl', // Use WebGL for better performance and quality
            width: ViewW ,//window.innerWidth,
            height: ViewH,//window.innerHeight,
            backgroundColor: 0x000000,
            antialias: true, // Enhanced anti-aliasing for smooth edges
            powerPreference: 'high-performance', // Use dedicated GPU if available
            resizeTo: window, // Auto-resize target
            resolution: window.devicePixelRatio || 1, // Support high-DPI displays
            autoDensity: true, // Automatically adjust for device pixel ratio
            clearBeforeRender: true, // Clear canvas before each frame
            preserveDrawingBuffer: false // Better performance
        });
        console.log('PIXI Application initialized successfully');
    } catch (error) {
        console.error('Failed to initialize PIXI Application:', error);
        // Try fallback initialization
        try {
            PIXIApp = new PIXI.Application({
                width: ViewW,
                height: ViewH,
                backgroundColor: 0x000000,
                antialias: true
            });
            console.log('PIXI Application initialized with fallback method');
        } catch (fallbackError) {
            console.error('Fallback PIXI initialization also failed:', fallbackError);
            throw fallbackError;
        }
    }

    console.log('PIXI Renderer:', PIXIApp.renderer);
    //document.body.appendChild(PIXIApp.canvas);
    document.getElementById("pixi-container").appendChild(PIXIApp.canvas);
    
    // Add a test sprite to verify rendering is working
    const testSprite = new PIXI.Sprite(PIXI.Texture.WHITE);
    testSprite.tint = 0xFF0000; // Red color
    testSprite.width = 50;
    testSprite.height = 50;
    testSprite.position.set(100, 100);
    PIXICam.addChild(testSprite);
    console.log('Test sprite added to verify rendering');


// create viewport


// activate plugins
    //PIXI_Viewport.drag().pinch().wheel().decelerate();

// add a red box
    //const sprite = PIXI_Viewport.addChild(new PIXI.Sprite(PIXI.Texture.WHITE));
    //sprite.tint = 0xff0000;
    //sprite.width = sprite.height = 100;
    //sprite.position.set(100, 100);

    // create viewport
    //const viewport = new pixi_viewport.Viewport({
    //screenWidth: window.innerWidth,
    //screenHeight: window.innerHeight,
    //worldWidth: 1000,
    //worldHeight: 1000,
    //events: app.renderer.events, // the interaction module is important for wheel to work properly when renderer.view is placed or scaled
    //});

    // add the viewport to the stage
    //app.stage.addChild(viewport);

    //viewport.drag().pinch().wheel().decelerate();

    //const sprite = viewport.addChild(new PIXI.Sprite(PIXI.Texture.WHITE));
    //sprite.tint = 0xff0000;
    //sprite.width = sprite.height = 100;
    //sprite.position.set(100, 100);
/*
    await PIXIApp.init(
        {
            width: ViewW ,//window.innerWidth,
            height: ViewH,//window.innerHeight,
            backgroundColor: 0x000000,
            antialias: true, // Smooth pixelated edges
            preference: 'webgl', // 'webgl' or 'webgpu'
            resizeTo: window, // Auto-resize target
            //autoDensity: true,
            //resolution: window.devicePixelRatio
        }
    )*/

    //texture_h = PIXI.Texture.from('img/ch.png');//Head
    //texture0 = PIXI.Texture.from('img/c0.png');//Eyes
    //tex_eye = PIXI.Texture.from('img/c0b.png');//eyes for player
    //texture1 = PIXI.Texture.from('img/c1.png');
    //texture2 = PIXI.Texture.from('img/c2.png');
    //texture3 = PIXI.Texture.from('img/c3.png');
    //texture4 = PIXI.Texture.from('img/c4.png');
    //texture_bk = PIXI.Texture.from('img/bk.png');
    //tex_glow = PIXI.Texture.from('img/c4g.png');

    //document.body.appendChild(PIXIApp.view);
    //document.getElementById("pixi-container").appendChild(PIXIApp.canvas);

    PIXICam = new PIXI.Container();
    /*
    PIXICam = new PIXI_VP.Viewport({
        screenWidth: window.innerWidth,
        screenHeight: window.innerHeight,
        worldWidth: 1024,//default view size
        worldHeight: 1024,
        events: PIXIApp.renderer.events, // the interaction module is important for wheel to work properly when renderer.view is placed or scaled
    });*/

// add the viewport to the stage
    //PIXIApp.stage.addChild(PIXI_Viewport);


    PIXIApp.stage.addChild(PIXICam);
//PIXI_Viewport.addChild(PIXICam);
    //PIXICam.scale.set(2);//Default
    PIXICam.sortableChildren = true;

    //Viewport - Autoscale
    //PIXI_Viewport = new PIXI_VP.Viewport(
        //{
            //screenWidth: window.innerWidth,
            //screenHeight: window.innerHeight,
            //worldWidth: 10000,//ViewW,
            //worldHeight: 10000,//ViewH,
            //events: PIXIApp.renderer.events,
            // the interaction module is important for wheel to work properly when renderer.view is placed or scaled
        //}
    //);

// add the viewport to the stage
//    PIXIApp.stage.addChild(PIXI_Viewport);

// activate plugins
//    PIXI_Viewport.drag().pinch().wheel().decelerate();

// add a red box
    //const sprite = viewport.addChild(new PIXI.Sprite(PIXI.Texture.WHITE));
    //sprite.tint = 0xff0000;
    //sprite.width = sprite.height = 100;
    //sprite.position.set(100, 100);


    //Filter Game
//    PIXICam.GLOW_FILTER = new PIXI.filters.AdjustmentFilter({
//        brightness: 1.2, // Increase brightness by 20%
        //contrast: 0.8,   // Decrease contrast by 20%
//        saturation: 1.2  // Increase saturation by 50%
//    });

/*
    PIXICam.GLOW_FILTER = new PIXI.filters.GlowFilter({
        distance: 35,       // The distance of the glow
        outerStrength: 1,   // The strength of the outer glow
        innerStrength: 0,   // The strength of the inner glow (optional)
        color: 0xFFFFFF,    // The color of the glow (e.g., gold)
        quality: 0.1        // The quality of the glow (higher is better but more expensive)
    });*/
    //PIXICam.filters = [PIXICam.GLOW_FILTER];


    // Create the background sprite with a basic white texture
    let bg = new PIXI.Sprite(PIXI.Texture.WHITE);
    // Set it to fill the screen
    bg.width = MapWH;//PIXIApp.screen.width;
    bg.height = MapWH;//PIXIApp.screen.height;
    // Tint it to whatever color you want, here red
    bg.tint = 0x111111;
    // Add a click handler
    bg.interactive = true;
    bg.on('pointerdown', function(event){
        let mx = Math.floor(event.data.global.x)
        let my = Math.floor(event.data.global.y)
        MDown = 1;
        if(mx > 0 && my > 0 && mx < PIXIApp.screen.width && my < PIXIApp.screen.height) {
            let ox = PIXIApp.screen.width/2 - mx;
            let oy = PIXIApp.screen.height/2 - my;
            INPUT = [ox, oy, MDown];
        }
    });
    bg.on('pointermove', function(event){
        let mx = Math.floor(event.data.global.x)
        let my = Math.floor(event.data.global.y)
        if(mx > 0 && my > 0 && mx < PIXIApp.screen.width && my < PIXIApp.screen.height){
            //console.log(`Mouse X: ${mx}, Mouse Y: ${my}`);
            let dc = Object.keys(OBJS.dynamics).length;
            let uc = Object.keys(OBJS.units).length;
            if(DATA){
                dc = dc + "/" + Object.keys(DATA.dynamics).length;
                uc = uc + "/" + Object.keys(DATA.units).length;
            }
            let ox = PIXIApp.screen.width/2 - mx;
            let oy = PIXIApp.screen.height/2 - my;
            let str = "[ " + mx + ", " + my + " ] dcount: " + dc + " ucount: " + uc
            str = str + " offset: " + ox + "," + oy;
            str = str + " Zoom: " + (PIXICam.scale.x).toFixed(2);
            str = str + " Ping: " + PING
            //$("#info").html(str);
            GD["info_text"].text = str;
            //GD["info_text"].text = mx + " " + my;
            //INPUT = [mx, my];
            INPUT = [ox, oy, MDown];
        }
        //console.log(mx + " " + my)

    });
    bg.on('pointerup', function(event){
        let mx = Math.floor(event.data.global.x)
        let my = Math.floor(event.data.global.y)
        console.log(`Mouse X: ${mx}, Mouse Y: ${my}`);
        MDown = 0;
        if(mx > 0 && my > 0 && mx < PIXIApp.screen.width && my < PIXIApp.screen.height) {
            let ox = PIXIApp.screen.width/2 - mx;
            let oy = PIXIApp.screen.height/2 - my;
            INPUT = [ox, oy, MDown];
        }
    });
    bg.on('pointerout', function(event){
        let mx = Math.floor(event.data.global.x)
        let my = Math.floor(event.data.global.y)
        console.log(`OUT Mouse X: ${mx}, Mouse Y: ${my}`);
        MDown = 0;
        if(mx > 0 && my > 0 && mx < PIXIApp.screen.width && my < PIXIApp.screen.height) {
            let ox = PIXIApp.screen.width/2 - mx;
            let oy = PIXIApp.screen.height/2 - my;
            INPUT = [ox, oy, MDown];
        }
    });
    // Add it to the stage as the first object
    //PIXIApp.stage.addChild(bg);
    PIXICam.addChild(bg);
    //PIXI_Viewport.addChild(bg)


    //Zoom test
    bg.addEventListener('wheel', (event) => {
        event.preventDefault(); // Prevent page scrolling
        const zoomFactor = 1.5; // Adjust for desired zoom speed

        if (event.deltaY < 0) { // Scrolling up (zoom in)
            // Example: Zoom in on a specific container
            //PIXICam.scale.set(0.7);
            if(PIXICam.scale.x < 5){
                PIXICam.scale.x *= zoomFactor;
                PIXICam.scale.y *= zoomFactor;

            }
        } else { // Scrolling down (zoom out)
            if(PIXICam.scale.x > 0.1){
                PIXICam.scale.x /= zoomFactor;
                PIXICam.scale.y /= zoomFactor;

            }
        }
    });

    //const tilingSprite = new PIXI.TilingSprite(texture_bk, MapWH, MapWH);
    PIXITiledBK = new PIXI.TilingSprite(texture_bk, ViewW, ViewH);
    PIXITiledBK.position.set(0, 0);
    PIXICam.addChild(PIXITiledBK);

    PIXIGfx = new PIXI.Graphics();
    PIXIGfx.lineStyle(50, 0xFF0000).circle(MapWH/2,MapWH/2,MapWH/2).stroke(0xFF0000)
    //Draws it here
    PIXICam.addChild(PIXIGfx);

    let textStyle = new PIXI.TextStyle({
        fontFamily: 'Arial',  fontSize: 14, fill: 0xffffff,
        align: 'center', dropShadow: true,  dropShadowColor: '#000000',
        dropShadowBlur: 4,dropShadowAngle: Math.PI / 6,
        dropShadowDistance: 6,
    });
    GD["info_text"] = new PIXI.Text('Hello, PixiJS!', textStyle);
    GD["info_text"].x = 512; GD["info_text"].y = 20;
    GD["info_text"].anchor.set(0.5); // Center the anchor point
    PIXIApp.stage.addChild(GD["info_text"]);
    //PIXICam.addChild(GD["info_text"]);

    setInterval(()=>{
        if(INPUT && socket){
            socket.send(JSON.stringify({type:"input", d:INPUT}));

            //FixedUpdate()
            //INPUT = null;//reset
        }
    }, 100);

    PIXIApp.ticker.add((delta) => {
        Process(delta);
    });

// Assuming 'app.stage' is your main container
    let zoomFactor = 2;
    //PIXIApp.stage.scale.x *= zoomFactor;
    //PIXIApp.stage.scale.y *= zoomFactor;

/*
    const viewport = new Viewport({
        screenWidth: window.innerWidth,
        screenHeight: window.innerHeight,
        worldWidth: 1000, // Example world size
        worldHeight: 1000,
        // Add other options as needed
    });

    PIXIApp.stage.addChild(viewport);

// Enable mouse wheel zooming
    viewport.wheel();

// You can also programmatically zoom
    viewport.zoom(zoomFactor);*/
}

class SnakeView {
	constructor(container, textures) {
		this.container = container;
		this.textures = textures; // { bodyStrip, segment, head, eye }
		this.points = [];
		
		// Enhanced rope with better texture scaling and smoothing
		this.rope = new PIXI.SimpleRope(this.textures.bodyStrip, this.points, 0.5);
		this.rope.zIndex = 500;
		this.rope.texture.scaleMode = PIXI.SCALE_MODES.LINEAR; // Better texture scaling
		
		// Enhanced head with better anchor and smoothing
		this.head = new PIXI.Sprite(this.textures.head);
		this.head.anchor.set(0.5);
		this.head.zIndex = 1000;
		this.head.texture.scaleMode = PIXI.SCALE_MODES.LINEAR;
		
		// Enhanced eyes with better positioning
		this.eyeL = new PIXI.Sprite(this.textures.eye);
		this.eyeR = new PIXI.Sprite(this.textures.eye);
		this.eyeL.anchor.set(0.5); 
		this.eyeR.anchor.set(0.5);
		this.eyeL.texture.scaleMode = PIXI.SCALE_MODES.LINEAR;
		this.eyeR.texture.scaleMode = PIXI.SCALE_MODES.LINEAR;
		
		this.segmentPool = [];
		this.smoothPoints = []; // Cache for smoothed points
		this.lastUpdateTime = 0;
		this.trailPoints = []; // For advanced trail effects
		this.particleSystem = null; // For particle effects
		
		// Create advanced trail effect
		this.createTrailEffect();
		
		this.container.addChild(this.rope);
		this.container.addChild(this.head);
		this.container.addChild(this.eyeL);
		this.container.addChild(this.eyeR);
	}
	ensureSegments(n) {
		while (this.segmentPool.length < n) {
			const s = new PIXI.Sprite(this.textures.segment);
			s.anchor.set(0.5);
			s.alpha = 0.95; // Slightly more opaque for better visibility
			s.zIndex = 700;
			s.texture.scaleMode = PIXI.SCALE_MODES.LINEAR; // Better texture scaling
			s.blendMode = PIXI.BLEND_MODES.NORMAL; // Ensure proper blending
			this.container.addChild(s);
			this.segmentPool.push(s);
		}
		for (let i = 0; i < this.segmentPool.length; i++) {
			this.segmentPool[i].visible = i < n;
		}
	}
	arcLength(points) {
		let L = [0];
		for (let i = 1; i < points.length; i++) {
			const dx = points[i].x - points[i-1].x;
			const dy = points[i].y - points[i-1].y;
			L[i] = L[i-1] + Math.hypot(dx, dy);
		}
		return L;
	}
	// Advanced smoothing algorithm with adaptive quality
	smoothPoints(points, iterations = 3) {
		if (points.length < 3) return points;
		let smoothed = [...points];
		
		for (let iter = 0; iter < iterations; iter++) {
			const newPoints = [];
			newPoints.push(smoothed[0]); // Keep first point
			
			for (let i = 1; i < smoothed.length - 1; i++) {
				const prev = smoothed[i - 1];
				const curr = smoothed[i];
				const next = smoothed[i + 1];
				
				// Adaptive smoothing based on curvature
				const dx1 = curr.x - prev.x;
				const dy1 = curr.y - prev.y;
				const dx2 = next.x - curr.x;
				const dy2 = next.y - curr.y;
				const curvature = Math.abs(dx1 * dy2 - dy1 * dx2);
				
				// Higher curvature = more smoothing
				const adaptiveFactor = Math.min(0.4, 0.15 + (curvature / 1000));
				const x = curr.x + adaptiveFactor * (prev.x + next.x - 2 * curr.x);
				const y = curr.y + adaptiveFactor * (prev.y + next.y - 2 * curr.y);
				newPoints.push({x, y});
			}
			
			newPoints.push(smoothed[smoothed.length - 1]); // Keep last point
			smoothed = newPoints;
		}
		
		return smoothed;
	}

	// Create advanced trail effect for Roblox-like appearance
	createTrailEffect() {
		this.trailGraphics = new PIXI.Graphics();
		this.trailGraphics.zIndex = 400; // Behind snake, above background
		this.container.addChild(this.trailGraphics);
	}

	// Update trail effect
	updateTrail(headPos, radius) {
		// Add current position to trail
		this.trailPoints.push({
			x: headPos.x,
			y: headPos.y,
			radius: radius,
			alpha: 1.0,
			time: Date.now()
		});

		// Limit trail length
		if (this.trailPoints.length > 20) {
			this.trailPoints.shift();
		}

		// Update trail graphics
		this.trailGraphics.clear();
		for (let i = 0; i < this.trailPoints.length; i++) {
			const point = this.trailPoints[i];
			const age = (Date.now() - point.time) / 1000; // Age in seconds
			const alpha = Math.max(0, 1 - (age * 2)); // Fade over 0.5 seconds
			
			if (alpha > 0) {
				this.trailGraphics.beginFill(0xFFFFFF, alpha * 0.3);
				this.trailGraphics.drawCircle(point.x, point.y, point.radius * 0.8);
				this.trailGraphics.endFill();
			}
		}
	}

	resampleByLength(points, spacing) {
		if (points.length === 0) return [];
		
		// Apply smoothing first for better curves
		const smoothedPoints = this.smoothPoints(points, 2);
		
		const L = this.arcLength(smoothedPoints);
		const total = L[L.length-1];
		const out = [];
		
		// Use adaptive spacing for better segment distribution
		const adaptiveSpacing = Math.max(spacing * 0.8, 4); // Slightly tighter spacing
		let d = 0, j = 0;
		
		for (; d <= total; d += adaptiveSpacing) {
			while (j < L.length-1 && L[j+1] < d) j++;
			const t = (d - L[j]) / Math.max(1e-6, (L[j+1]-L[j]));
			const x = smoothedPoints[j].x + (smoothedPoints[j+1].x - smoothedPoints[j].x) * t;
			const y = smoothedPoints[j].y + (smoothedPoints[j+1].y - smoothedPoints[j].y) * t;
			out.push({x,y});
		}
		
		return out;
	}
	updateFromUnits(units) {
		if (!units || units.length === 0) return;
		
		// Throttle updates for better performance
		const now = performance.now();
		if (now - this.lastUpdateTime < 16) return; // ~60fps max
		this.lastUpdateTime = now;
		
		// order units by linkIndex if present (index 18)
		const ordered = [...units].sort((a,b)=> (a[18]||0)-(b[18]||0));
		// anchors from server arrays: [type,x,y,z,r,w,h,radius,angle,...,color,isLead,boost,bright,owner,linkIndex]
		const anchors = ordered.map(u=>({x:u[1], y:u[2]}));
		if (anchors.length < 2) return;
		
		// Enhanced smoothing with better interpolation
		const smoothed = [];
		for (let i=0;i<anchors.length;i++){
			const a = anchors[i];
			smoothed.push(a);
			if (i<anchors.length-1){
				const b = anchors[i+1];
				// Better interpolation for smoother curves
				const mid1 = {x:(a.x*3+b.x)/4, y:(a.y*3+b.y)/4};
				const mid2 = {x:(a.x+b.x*3)/4, y:(a.y+b.y*3)/4};
				smoothed.push(mid1);
				smoothed.push(mid2);
			}
		}
		
		const radius = ordered[0][7];
		// Adaptive spacing based on snake size for better visual quality
		const baseSpacing = Math.max(4, Math.floor(radius * 0.8));
		const sampled = this.resampleByLength(smoothed, baseSpacing);
		
		// Update rope points with smooth interpolation
		this.rope.points.length = 0;
		for (let i=0;i<sampled.length;i++){
			const p = sampled[i];
			this.rope.points.push(new PIXI.Point(p.x, p.y));
		}
		
		// Enhanced head positioning with smooth scaling and trail
		const headU = ordered[0];
		this.head.position.set(headU[1], headU[2]);
		this.head.rotation = headU[8];
		this.head.scale.set(radius / 16); // Scale head based on radius
		
		// Update trail effect
		this.updateTrail({x: headU[1], y: headU[2]}, radius);
		
		// Enhanced eye positioning with better offset calculation
		const eyeOff = Math.max(4, Math.floor(radius*0.4));
		const ex = Math.cos(this.head.rotation);
		const ey = Math.sin(this.head.rotation);
		this.eyeL.position.set(this.head.x + ex*eyeOff - ey*eyeOff*0.5, this.head.y + ey*eyeOff + ex*eyeOff*0.5);
		this.eyeR.position.set(this.head.x + ex*eyeOff + ey*eyeOff*0.5, this.head.y + ey*eyeOff - ex*eyeOff*0.5);
		this.eyeL.rotation = this.head.rotation; 
		this.eyeR.rotation = this.head.rotation;
		this.eyeL.scale.set(radius / 16);
		this.eyeR.scale.set(radius / 16);
		
		// Enhanced segment rendering with better spacing and rotation
		const segEvery = Math.max(1, Math.floor(sampled.length / 20)); // Adaptive segment density
		const segCount = Math.max(0, Math.floor(sampled.length/segEvery) - 2); // Leave space for head
		this.ensureSegments(segCount);
		
		for (let i=0;i<segCount;i++){
			const p = sampled[i*segEvery + 1]; // Offset to avoid head overlap
			const s = this.segmentPool[i];
			s.position.set(p.x, p.y);
			
			// Smooth rotation calculation
			if (i>0){
				const p0 = sampled[i*segEvery];
				s.rotation = Math.atan2(p.y - p0.y, p.x - p0.x);
			} else if (sampled.length > 1) {
				const p0 = sampled[0];
				s.rotation = Math.atan2(p.y - p0.y, p.x - p0.x);
			}
			
			// Smooth scaling based on position along snake
			const scaleFactor = 0.8 + (i / segCount) * 0.2; // Gradual size increase
			s.width = radius * 2 * scaleFactor; 
			s.height = radius * 2 * scaleFactor;
			
			// Enhanced visual effects
			s.alpha = 0.9 + (i / segCount) * 0.1; // Gradual alpha increase
		}
	}
}
