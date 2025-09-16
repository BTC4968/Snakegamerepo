import * as PIXI from "pixi.js";
import * as pixi_viewport from "pixi-viewport";
////import { Application, Assets, Sprite } from "pixi.js";
////import { Viewport } from "pixi-viewport";

declare global {
  interface Window {
    PIXI: any;
    PIXI_VIEW_PORT: any;
  }
}
window.PIXI = PIXI;
window.PIXI_VIEW_PORT = pixi_viewport;
console.log(window.PIXI);
console.log(window.PIXI_VIEW_PORT);
if (typeof window !== 'undefined') {

  //console.log(window.innerWidth);
  //console.log(window.GD);
  //const PI: number = 3.14159;
  //window["PIXI"]: any = PIXI;
  //window["VPort"]: pixi_viewport = pixi_viewport;
  //console.log(window.location.href);
  //console.log("TEST BUILD")

}


(async () => {

//  console.log(window)

  //window["PIXI"] = require("PIXI");
  //window["VPort"] = require("pixi-viewport");


  // Create a new application
//  const app = new PIXI.Application();

  // Initialize the application
//  await app.init({ background: "#1099bb", resizeTo: window });

  // Append the application canvas to the document body
  //document.getElementById("pixi-container").appendChild(app.canvas);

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

  // Load the bunny texture
//  const texture = await Assets.load("/assets/bunny.png");

  // Create a bunny Sprite
//  const bunny = new Sprite(texture);

  // Center the sprite's anchor point
//  bunny.anchor.set(0.5);

  // Move the sprite to the center of the screen
//  bunny.position.set(app.screen.width / 2, app.screen.height / 2);

  // Add the bunny to the stage
//  app.stage.addChild(bunny);

  // Listen for animate update
//  app.ticker.add((time) => {
    // Just for fun, let's rotate mr rabbit a little.
    // * Delta is 1 if running at 100% performance *
    // * Creates frame-independent transformation *
//    bunny.rotation += 0.1 * time.deltaTime;
//  });
})();
