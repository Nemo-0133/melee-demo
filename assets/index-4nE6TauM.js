(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var e=class{fixedStep;updateFn;renderFn;running=!1;rafId=0;lastTime=0;accumulator=0;constructor(e,t,n=60){this.updateFn=e,this.renderFn=t,this.fixedStep=1/n}start(){this.running||(this.running=!0,this.lastTime=performance.now(),this.accumulator=0,this.rafId=requestAnimationFrame(this.loop))}stop(){this.running=!1,cancelAnimationFrame(this.rafId)}loop=e=>{if(!this.running)return;let t=Math.min((e-this.lastTime)/1e3,.1);for(this.lastTime=e,this.accumulator+=t;this.accumulator>=this.fixedStep;)this.updateFn(this.fixedStep),this.accumulator-=this.fixedStep;let n=this.accumulator/this.fixedStep;this.renderFn(n),this.rafId=requestAnimationFrame(this.loop)}},t=class{targetElement;keysDown=new Set;actionBuffers=new Map;onLockChange;mouseDX=0;mouseDY=0;isPointerLocked=!1;isRawMouseActive=!1;isLeftMouseDown=!1;constructor(e,t){this.targetElement=e,this.onLockChange=t,window.addEventListener(`keydown`,this.handleKeyDown),window.addEventListener(`keyup`,this.handleKeyUp),window.addEventListener(`mousedown`,this.handleMouseDown),window.addEventListener(`mouseup`,this.handleMouseUp),window.addEventListener(`mousemove`,this.handleMouseMove),window.addEventListener(`contextmenu`,this.handleContextMenu),window.addEventListener(`blur`,this.handleBlur),document.addEventListener(`pointerlockchange`,this.handlePointerLockChange)}requestLock(){if(this.isPointerLocked)return;let e=this.targetElement;try{let t=e.requestPointerLock({unadjustedMovement:!0});t&&typeof t.then==`function`?t.then(()=>{this.isRawMouseActive=!0}).catch(()=>{this.isRawMouseActive=!1,this.targetElement.requestPointerLock()}):this.isRawMouseActive=!0}catch{this.isRawMouseActive=!1,this.targetElement.requestPointerLock()}}isDown(e){return this.keysDown.has(e)}hasBuffer(e){return(this.actionBuffers.get(e)??0)>0}consumeBuffer(e){return(this.actionBuffers.get(e)??0)>0&&(this.actionBuffers.delete(e),!0)}tickBuffers(e){for(let[t,n]of this.actionBuffers.entries()){let r=n-e;r<=0?this.actionBuffers.delete(t):this.actionBuffers.set(t,r)}}consumeMouseDelta(){let e=this.mouseDX,t=this.mouseDY;return this.mouseDX=0,this.mouseDY=0,{dx:e,dy:t}}handleContextMenu=e=>{(this.isPointerLocked||e.target===this.targetElement)&&e.preventDefault()};handleMouseDown=e=>{this.isPointerLocked&&(e.button===0?(this.isLeftMouseDown=!0,this.actionBuffers.set(`lightAttack`,.16)):e.button===2?(e.preventDefault(),this.actionBuffers.set(`heavyAttack`,.18)):e.button===1&&(e.preventDefault(),this.actionBuffers.set(`weaponSkill`,.18)))};handleMouseUp=e=>{e.button===0&&this.isLeftMouseDown&&(this.isLeftMouseDown=!1,this.isPointerLocked&&this.actionBuffers.set(`lightRelease`,.18))};handleKeyDown=e=>{this.keysDown.has(e.code)||(e.code===`Space`&&this.actionBuffers.set(`jump`,.14),(e.code===`KeyC`||e.code===`AltLeft`)&&this.actionBuffers.set(`slide`,.15),e.code===`KeyE`&&this.actionBuffers.set(`interact`,.16),e.code===`KeyF`&&this.actionBuffers.set(`grabProp`,.16),e.code===`KeyG`&&this.actionBuffers.set(`useFieldCard`,.18),e.code===`KeyT`&&this.actionBuffers.set(`toggleDoor`,.15),e.code===`KeyK`&&this.actionBuffers.set(`openSkills`,.16),e.code===`KeyQ`&&this.actionBuffers.set(`castMagic`,.16),e.code===`KeyR`&&this.actionBuffers.set(`switchMagic`,.15),e.code===`Digit1`&&this.actionBuffers.set(`weapon1`,.15),e.code===`Digit2`&&this.actionBuffers.set(`weapon2`,.15)),this.keysDown.add(e.code),this.isPointerLocked&&(e.code===`Space`||e.code===`AltLeft`)&&e.preventDefault()};handleKeyUp=e=>{this.keysDown.delete(e.code)};handleMouseMove=e=>{this.isPointerLocked&&(Math.abs(e.movementX)>450||Math.abs(e.movementY)>450||(this.mouseDX+=e.movementX,this.mouseDY+=e.movementY))};handleBlur=()=>{this.keysDown.clear(),this.actionBuffers.clear(),this.isLeftMouseDown=!1};handlePointerLockChange=()=>{this.isPointerLocked=document.pointerLockElement===this.targetElement,this.isPointerLocked||(this.keysDown.clear(),this.mouseDX=0,this.mouseDY=0,this.isLeftMouseDown=!1),this.onLockChange?.(this.isPointerLocked)}},n=class{colliders=[];clear(){this.colliders.length=0}addBox(e){this.colliders.push(e)}addBoxCenter(e,t,n,r,i,a,o,s=!0){this.colliders.push({id:e,tag:t,minX:n-i*.5,maxX:n+i*.5,minZ:r-a*.5,maxZ:r+a*.5,height:o,solid:s})}removeBox(e){let t=this.colliders.findIndex(t=>t.id===e);t!==-1&&this.colliders.splice(t,1)}updateBoxCenter(e,t,n,r,i,a,o){let s=this.colliders.find(t=>t.id===e);s&&(s.minX=t-r*.5,s.maxX=t+r*.5,s.minZ=n-i*.5,s.maxZ=n+i*.5,s.height=a,s.solid=o)}setBoxSolid(e,t){let n=this.colliders.find(t=>t.id===e);n&&(n.solid=t)}getColliders(){return this.colliders}intersectsSolidPoint(e,t,n,r){for(let i of this.colliders){if(!i.solid||t-r>i.height||t+r<0)continue;let a=Math.max(i.minX,Math.min(e,i.maxX)),o=Math.max(i.minZ,Math.min(n,i.maxZ)),s=e-a,c=n-o;if(s*s+c*c<=r*r)return!0}return!1}raycastHardStructure(e,t,n,r,i,a,o,s=.14){let c=Math.hypot(r,i,a);if(c<1e-6||o<=.1)return null;let l=r/c,u=i/c,d=a/c,f=.12,p=Math.ceil(o/f);for(let r=2;r<=p;r++){let i=Math.min(o,r*f),a=e+l*i,c=t+u*i,p=n+d*i;for(let e of this.colliders){if(!e.solid||e.tag!==`wall`&&e.tag!==`pillar`&&e.tag!==`shelf`&&e.tag!==`door`||c-s>e.height||c+s<0)continue;let t=Math.max(e.minX,Math.min(a,e.maxX)),n=Math.max(e.minZ,Math.min(p,e.maxZ)),r=a-t,o=p-n;if(r*r+o*o<=s*s)return{x:a,y:c,z:p,dist:i,tag:e.tag}}}return null}resolveCircle(e,t,n,r,i,a){let o=e,s=t,c=i,l=a,u=!1,d=.22;for(let e=0;e<2;e++)for(let e of this.colliders){if(!e.solid||n>=e.height-d)continue;let t=Math.max(e.minX,Math.min(o,e.maxX)),i=Math.max(e.minZ,Math.min(s,e.maxZ)),a=o-t,f=s-i,p=a*a+f*f;if(p>=r*r)continue;u=!0;let m=0,h=0,g=0;if(p>1e-8){let e=Math.sqrt(p);m=a/e,h=f/e,g=r-e}else{let t=Math.abs(o-e.minX),n=Math.abs(e.maxX-o),i=Math.abs(s-e.minZ),a=Math.abs(e.maxZ-s),c=Math.min(t,n,i,a);c===t?(m=-1,g=t+r):c===n?(m=1,g=n+r):c===i?(h=-1,g=i+r):(h=1,g=a+r)}o+=m*g,s+=h*g;let _=c*m+l*h;_<0&&(c-=_*m,l-=_*h)}let f=0,p=r*.88*(r*.88);for(let e of this.colliders){if(!e.solid||e.height>n+d)continue;let t=Math.max(e.minX,Math.min(o,e.maxX)),r=Math.max(e.minZ,Math.min(s,e.maxZ)),i=o-t,a=s-r;i*i+a*a<=p&&e.height>f&&(f=e.height)}return{x:o,z:s,vx:c,vz:l,groundY:f,hitSolid:u}}findWallNormal(e,t,n,r){let i=r*r,a=null;for(let r of this.colliders){if(!r.solid||r.height<2.2||n>=r.height-.3)continue;let o=Math.max(r.minX,Math.min(e,r.maxX)),s=Math.max(r.minZ,Math.min(t,r.maxZ)),c=e-o,l=t-s,u=c*c+l*l;if(u>1e-8&&u<=i){i=u;let e=Math.sqrt(u);a={nx:c/e,nz:l/e,tag:r.tag}}}return a}getNearbyTags(e,t,n){let r=new Set,i=n*n;for(let n of this.colliders){if(!n.solid)continue;let a=Math.max(n.minX,Math.min(e,n.maxX)),o=Math.max(n.minZ,Math.min(t,n.maxZ)),s=e-a,c=t-o;s*s+c*c<=i&&r.add(n.tag)}return Array.from(r)}},r=class{props=[];heldProp=null;dropColliderSeq=0;clear(e){if(e)for(let t of this.props)t.colliderId&&e.setBoxSolid(t.colliderId,!1);this.props.length=0,this.heldProp=null}spawnProp(e,t,n,r,i,a,o,s,c=0,l=0){let u=null;l<=.01&&(u=`prop-col-${t}`,e.addBoxCenter(u,n,r,i,a,o,s,!0));let d={id:t,kind:n,x:r,y:l,z:i,vx:0,vy:0,vz:0,width:a,depth:o,height:s,colorVariant:c,state:`GROUND`,spinAngle:0,colliderId:u};return this.props.push(d),d}findGrabbable(e,t,n,r,i,a){if(this.heldProp)return null;let o=null,s=1/0;for(let c of this.props){if(c.state!==`GROUND`)continue;let l=c.x-e,u=c.y+c.height*.5-t,d=c.z-n,f=Math.hypot(l,u,d);if(f>3.6||f<.15)continue;let p=(l*r+u*i+d*a)/f;if(p<.72)continue;let m=f*(1.4-p);m<s&&(s=m,o=c)}return o}grab(e,t){this.heldProp||e.state!==`GROUND`||(this.heldProp=e,e.state=`HELD`,e.vx=0,e.vy=0,e.vz=0,e.colliderId&&=(t.setBoxSolid(e.colliderId,!1),null))}drop(e,t,n,r,i){if(!this.heldProp)return;let a=this.heldProp;this.heldProp=null;let o=Math.hypot(r,i)||1,s=t+r/o*1.45,c=n+i/o*1.45,l=Math.max(a.width,a.depth)*.45,u=e.resolveCircle(s,c,1.15,l,0,0);if(a.x=u.x,a.z=u.z,a.y=u.groundY,a.vx=0,a.vy=0,a.vz=0,a.spinAngle=0,a.state=`GROUND`,a.y<=.05){let t=`prop-drop-${++this.dropColliderSeq}`;e.addBoxCenter(t,a.kind,a.x,a.z,a.width,a.depth,a.height,!0),a.colliderId=t}}throwHeld(e,t,n,r,i,a){if(!this.heldProp)return;let o=this.heldProp;this.heldProp=null,o.state=`THROWN`,o.x=e+r*.9,o.y=Math.max(.4,t-.12+i*.6),o.z=n+a*.9;let s=22.5;o.vx=r*s,o.vy=i*s+3.2,o.vz=a*s}update(e,t,n,r,i,a,o,s,c,l){let u=!1;if(this.heldProp){let t=this.heldProp;t.x=r+o*1.15,t.y=i-.36+s*.75,t.z=a+c*1.15,t.spinAngle+=e*1.8}for(let r of this.props){if(r.state!==`THROWN`)continue;r.vy-=21*e,r.x+=r.vx*e,r.y+=r.vy*e,r.z+=r.vz*e,r.spinAngle+=e*11;let i=null,a=Math.max(r.width,r.depth)*.5;for(let e of n)if(e.isAlive&&Math.hypot(r.x-e.x,r.z-e.z)<=e.radius+a+.15&&r.y<=e.y+e.height+.25&&r.y+r.height>=e.y){i=e;break}i?(r.state=`BROKEN`,u=!0,l({prop:r,enemy:i,x:r.x,y:r.y+r.height*.5,z:r.z})):(r.y<=.05||t.intersectsSolidPoint(r.x,r.y+r.height*.4,r.z,a*.75))&&(r.state=`BROKEN`,u=!0,l({prop:r,enemy:null,x:r.x,y:Math.max(.2,r.y+.2),z:r.z}))}return u}},i={radius:.44,walkSpeed:6.8,sprintSpeed:10.8,acceleration:48,airAcceleration:16,groundFriction:15,jumpVelocity:7.6,wallJumpUpVelocity:8.4,wallJumpPush:9.8,wallJumpForwardBoost:5.5,gravity:21.5,coyoteTime:.1,slideStartSpeed:16.6,slideMinSpeed:5.2,slideDuration:.48,slideCooldown:.5,slideSteerWeight:3.4,standEyeHeight:1.75,slideEyeHeight:.85,eyeLerpRate:15,baseFov:90,sprintFov:97,slideFov:105,fovLerpRate:11,mouseSensitivity:.0021},a=class{x=0;y=0;z=22.5;vx=0;vy=0;vz=0;yaw=0;pitch=0;roll=0;eyeHeight=i.standEyeHeight;fov=i.baseFov;state=`IDLE`;isGrounded=!0;wallJumpsLeft=2;maxWallJumps=2;wallJumpCooldown=0;slideTimer=0;slideCooldown=0;wallJumpEmpowered=!1;wallJumpChainCount=0;isAerialDiving=!1;divePeakY=0;pendingDiveLanding=null;prevX=0;prevY=0;prevZ=22.5;prevEyeHeight=i.standEyeHeight;prevRoll=0;prevFov=i.baseFov;coyoteTimer=0;slideDirX=0;slideDirZ=-1;bobTimer=0;rollImpulse=0;get speed(){return Math.hypot(this.vx,this.vz)}applyLook(e,t){(e!==0||t!==0)&&(this.yaw-=e*i.mouseSensitivity,this.pitch-=t*i.mouseSensitivity,this.pitch=Math.max(-1.42,Math.min(1.42,this.pitch)))}triggerAerialDive(e,t){if(this.isGrounded||!this.wallJumpEmpowered||this.isAerialDiving)return!1;this.isAerialDiving=!0,this.divePeakY=Math.max(this.y,1.8);let n=Math.hypot(e,t)||1;return this.vx=e/n*11.5,this.vz=t/n*11.5,this.vy=-25.5,!0}consumeDiveLanding(){let e=this.pendingDiveLanding;return this.pendingDiveLanding=null,e}getRenderPose(e){let t=Math.max(0,Math.min(1,e)),n=this.prevX+(this.x-this.prevX)*t,r=this.prevY+(this.y-this.prevY)*t,i=this.prevZ+(this.z-this.prevZ)*t,a=this.prevEyeHeight+(this.eyeHeight-this.prevEyeHeight)*t,o=this.prevRoll+(this.roll-this.prevRoll)*t,s=this.prevFov+(this.fov-this.prevFov)*t;return{x:n,y:r+a,z:i,yaw:this.yaw,pitch:this.pitch,roll:o,fov:s}}update(e,t,n){this.prevX=this.x,this.prevY=this.y,this.prevZ=this.z,this.prevEyeHeight=this.eyeHeight,this.prevRoll=this.roll,this.prevFov=this.fov,this.slideCooldown>0&&(this.slideCooldown=Math.max(0,this.slideCooldown-e)),this.wallJumpCooldown>0&&(this.wallJumpCooldown=Math.max(0,this.wallJumpCooldown-e)),this.isGrounded?(this.coyoteTimer=i.coyoteTime,this.wallJumpsLeft=this.maxWallJumps):this.coyoteTimer>0&&(this.coyoteTimer=Math.max(0,this.coyoteTimer-e));let r=+!!t.isDown(`KeyW`)-!!t.isDown(`KeyS`),a=+!!t.isDown(`KeyD`)-!!t.isDown(`KeyA`),o=t.isDown(`ShiftLeft`)||t.isDown(`ShiftRight`),s=-Math.sin(this.yaw),c=-Math.cos(this.yaw),l=Math.cos(this.yaw),u=-Math.sin(this.yaw),d=s*r+l*a,f=c*r+u*a,p=Math.hypot(d,f);if(p>0&&(d/=p,f/=p),t.hasBuffer(`jump`)){if(this.coyoteTimer>0)t.consumeBuffer(`jump`),this.state===`SLIDE`&&(this.slideTimer=0,this.slideCooldown=i.slideCooldown),this.vy=i.jumpVelocity,this.isGrounded=!1,this.coyoteTimer=0,this.state=`AIR`;else if(this.wallJumpsLeft>0&&this.wallJumpCooldown<=0){let e=n.findWallNormal(this.x,this.z,this.y,i.radius+.42);e&&(t.consumeBuffer(`jump`),this.performWallJump(e.nx,e.nz,s,c,l,u))}}this.isGrounded?this.state===`SLIDE`?this.updateSlideState(e,d,f,p,o):this.slideCooldown<=0&&p>0&&(o||this.speed>3.5)&&t.consumeBuffer(`slide`)?this.enterSlide(d,f):this.updateGroundState(e,d,f,p,o):(this.state=`AIR`,this.updateAirState(e,d,f,p,o)),this.vy-=i.gravity*e;let m=this.x+this.vx*e,h=this.z+this.vz*e,g=this.y+this.vy*e,_=n.resolveCircle(m,h,Math.max(this.y,g),i.radius,this.vx,this.vz);this.x=_.x,this.z=_.z,this.vx=_.vx,this.vz=_.vz,g<=_.groundY&&this.vy<=0?(this.y=_.groundY,this.vy=0,this.isGrounded||(this.isGrounded=!0,this.wallJumpsLeft=this.maxWallJumps,this.isAerialDiving&&=(this.pendingDiveLanding={peakY:this.divePeakY,chain:Math.max(1,this.wallJumpChainCount)},!1),this.wallJumpEmpowered=!1,this.wallJumpChainCount=0,this.state===`AIR`&&(this.state=p>0?o?`SPRINT`:`WALK`:`IDLE`))):(this.y=g,this.isGrounded=!1),this.state===`SLIDE`&&this.speed<2.4&&this.exitSlide(p,o),this.updateCameraFeel(e,a)}performWallJump(e,t,n,r,a,o){this.wallJumpsLeft=Math.max(0,this.wallJumpsLeft-1),this.wallJumpCooldown=.18,this.wallJumpEmpowered=!0,this.wallJumpChainCount=Math.min(2,this.wallJumpChainCount+1),this.isAerialDiving=!1,this.vy=i.wallJumpUpVelocity+(this.wallJumpChainCount>=2?1.15:.45),this.isGrounded=!1,this.state=`AIR`;let s=n*e+r*t,c=n-Math.min(0,s)*e,l=r-Math.min(0,s)*t,u=Math.hypot(c,l);u>.01&&(c/=u,l/=u),this.vx=e*i.wallJumpPush+c*i.wallJumpForwardBoost,this.vz=t*i.wallJumpPush+l*i.wallJumpForwardBoost;let d=a*e+o*t;this.rollImpulse=d>=0?-.11:.11}enterSlide(e,t){this.state=`SLIDE`,this.slideTimer=i.slideDuration,this.slideDirX=e,this.slideDirZ=t,this.vx=e*i.slideStartSpeed,this.vz=t*i.slideStartSpeed}exitSlide(e,t){this.slideCooldown=i.slideCooldown,this.slideTimer=0,this.state=e===0?`IDLE`:t?`SPRINT`:`WALK`}updateSlideState(e,t,n,r,a){if(this.slideTimer-=e,r>0){this.slideDirX+=t*i.slideSteerWeight*e,this.slideDirZ+=n*i.slideSteerWeight*e;let r=Math.hypot(this.slideDirX,this.slideDirZ);r>0&&(this.slideDirX/=r,this.slideDirZ/=r)}let o=1-Math.max(0,this.slideTimer)/i.slideDuration,s=i.slideStartSpeed+(i.slideMinSpeed-i.slideStartSpeed)*o;this.vx=this.slideDirX*s,this.vz=this.slideDirZ*s,this.slideTimer<=0&&this.exitSlide(r,a)}updateAirState(e,t,n,r,a){if(r<=0)return;let o=Math.max(this.speed,a?i.sprintSpeed:i.walkSpeed);this.vx+=t*i.airAcceleration*e,this.vz+=n*i.airAcceleration*e;let s=Math.hypot(this.vx,this.vz);if(s>o){let e=o/s;this.vx*=e,this.vz*=e}}updateGroundState(e,t,n,r,a){if(r>0){this.state=a?`SPRINT`:`WALK`;let r=a?i.sprintSpeed:i.walkSpeed,o=t*r,s=n*r,c=Math.min(1,i.acceleration*e);this.vx+=(o-this.vx)*c,this.vz+=(s-this.vz)*c}else{let t=Math.max(0,1-i.groundFriction*e);this.vx*=t,this.vz*=t,this.speed<.08&&(this.vx=0,this.vz=0,this.state=`IDLE`)}}updateCameraFeel(e,t){let n=this.state===`SLIDE`,r=0;if(this.isGrounded&&!n&&this.speed>.5){let t=this.state===`SPRINT`?13:9,n=this.state===`SPRINT`?.055:.032;this.bobTimer+=e*t,r=Math.sin(this.bobTimer)*n}else this.bobTimer=0;let a=(n?i.slideEyeHeight:i.standEyeHeight)+r;this.eyeHeight+=(a-this.eyeHeight)*Math.min(1,i.eyeLerpRate*e);let o=n?i.slideFov:this.state===`SPRINT`||this.state===`AIR`&&this.speed>9?i.sprintFov:i.baseFov;this.fov+=(o-this.fov)*Math.min(1,i.fovLerpRate*e),this.rollImpulse*=Math.max(0,1-10*e);let s=(n?-.055:-t*.016)+this.rollImpulse;this.roll+=(s-this.roll)*Math.min(1,14*e)}},o=class{id;archetype;variant;toolType;chassis;spawnX;spawnZ;spawnYaw;tempoScale;x;y=0;z;vx=0;vy=0;vz=0;facingYaw;radius;height;maxHp;staggerThreshold;attackDamage;attackRange;windupDuration;hp;stagger=0;state=`UNALERTED`;role=`IDLE`;isAlerted=!1;alertFlashTimer=0;hasShield;shieldIntact;shieldFlashTimer=0;targetX;targetZ;moveSpeed=2.5;stateTimer=0;stateDuration=.5;attackCooldown=0;hitFlashTimer=0;stunTimer=0;stunKind=`none`;executableTimer=0;respawnTimer=0;leapCooldown=2.2;wallJumpCooldown=3.5;wallNormalX=0;wallNormalZ=1;wallApproachTimer=0;isWallJumpPounce=!1;evolveProgress=0;evolveDuration=5.4;fleeTimer=0;readyToMutate=!1;poisonStacks=0;poisonTimer=0;poisonDpsPerStack=0;poisonTickAccum=0;slowTimer=0;slowFactor=0;shockVulnTimer=0;breathPhase;headTwitchYaw=0;headTwitchRoll=0;bodyBankRoll=0;tacticalSignalTimer=0;searchSweepPhase=0;twitchCooldown=1.4;sidestepCooldown=2.2;sidestepDir=1;isDummy=!1;rangeConfinedMaxX=null;hitFlinchTimer=0;hitFlinchZone=`TORSO`;hitFlinchSide=1;idleBehavior=`ROAM`;isFeeding=!1;feedCycleTime=0;feedCorpseX=0;feedCorpseZ=0;hasFeedTarget=!1;feedTimer=0;feedTearFiredInCycle=!1;roamTimer=1.5;roamGoalX=0;roamGoalZ=0;smoothMoveVx=0;smoothMoveVz=0;isBeingExecuted=!1;execType=null;execWallSide=-1;execProgress=0;execLegsSevered=!1;execHeadCrushed=!1;execHeadSevered=!1;execOnAllFours=!1;execStaggerRecoil=0;animPhase=0;rollAngle=0;currentSpeed=0;didDealDamage=!1;hasBounced=!1;strafeSign;idleLookTimer=0;autoRespawn=!1;path=[];pathIndex=0;repathTimer=0;lastPathGoalX=9999;lastPathGoalZ=9999;stuckCheckTimer=0;lastCheckX=0;lastCheckZ=0;constructor(e,t,n,r,i=0,a=0,o=`standard`,s,c=1,l=1){if(this.id=e,this.archetype=t,this.variant=o,this.spawnX=n,this.spawnZ=r,this.spawnYaw=i,this.tempoScale=1+Math.min(8,Math.max(0,l-1))*.04,this.x=n,this.y=a,this.z=r,this.lastCheckX=n,this.lastCheckZ=r,this.targetX=n,this.targetZ=r,this.roamGoalX=n,this.roamGoalZ=r,this.roamTimer=.8+e.charCodeAt(e.length-1)*13%10*.25,this.facingYaw=i,this.strafeSign=e.charCodeAt(e.length-1)%2==0?1:-1,this.breathPhase=(e.charCodeAt(0)*1.7+n*.4)%(Math.PI*2),this.twitchCooldown=.8+e.charCodeAt(e.length-1)*17%10*.25,this.hasShield=t===`grunt`&&o===`shield`,this.shieldIntact=this.hasShield,t===`elite`)this.toolType=`mutant_blades`,this.chassis=`apex`,this.radius=.68,this.height=2.75,this.maxHp=Math.round(340*c),this.staggerThreshold=145,this.attackDamage=24,this.attackRange=2.95,this.windupDuration=Math.max(.32,.48/this.tempoScale),this.role=`IDLE`,this.isAlerted=!1,this.state=`UNALERTED`;else if(t===`roller`)this.toolType=`saw`,this.chassis=`harvester`,this.radius=.44,this.height=.88,this.maxHp=Math.round(28*c),this.staggerThreshold=999,this.attackDamage=6,this.attackRange=1.65,this.windupDuration=.24,this.role=`RUSH`,this.isAlerted=!0,this.state=a>.2?`DROP`:`MOVE`;else{let t=s??(this.hasShield?`baton`:e.charCodeAt(e.length-1)%2==0?`saw`:`claws`);this.toolType=t,this.hasShield||t===`baton`?(this.chassis=`bulwark`,this.radius=.54,this.height=2.04,this.maxHp=Math.round(145*c),this.staggerThreshold=94,this.attackDamage=16,this.attackRange=2.18,this.windupDuration=Math.max(.42,.62/this.tempoScale)):t===`claws`?(this.chassis=`stalker`,this.radius=.46,this.height=1.88,this.maxHp=Math.round(92*c),this.staggerThreshold=60,this.attackDamage=13,this.attackRange=2.25,this.windupDuration=Math.max(.3,.44/this.tempoScale)):t===`lance`||t===`wrench`?(this.chassis=`crusher`,this.radius=.56,this.height=2.16,this.maxHp=Math.round(138*c),this.staggerThreshold=92,this.attackDamage=19,this.attackRange=2.85,this.windupDuration=Math.max(.46,.68/this.tempoScale)):(this.chassis=`harvester`,this.radius=.5,this.height=1.98,this.maxHp=Math.round(115*c),this.staggerThreshold=76,this.attackDamage=15,this.attackRange=2.22,this.windupDuration=Math.max(.38,.56/this.tempoScale)),this.role=`IDLE`,this.isAlerted=!1,this.state=`UNALERTED`}this.hp=this.maxHp}get isAlive(){return this.state!==`DEAD`}get isExecutable(){return this.state===`EXECUTABLE`}get isElite(){return this.archetype===`elite`}get isFleeingOrEvolving(){return this.state===`FLEE_EVOLVE`||this.state===`EVOLVING`}get stateProgress(){return this.stateDuration<=.001?1:Math.max(0,Math.min(1,1-this.stateTimer/this.stateDuration))}get isShieldBlocking(){return this.hasShield&&this.shieldIntact&&this.isAlerted&&this.state!==`WINDUP`&&this.state!==`ATTACK`&&this.state!==`STUNNED`&&this.state!==`EXECUTABLE`&&this.state!==`FLEE_EVOLVE`&&this.state!==`EVOLVING`&&this.y<=.1}get canParticipateInAI(){return this.isAlive&&this.isAlerted&&!this.isBeingExecuted&&this.state!==`UNALERTED`&&this.state!==`STUNNED`&&this.state!==`EXECUTABLE`&&this.state!==`FLEE_EVOLVE`&&this.state!==`EVOLVING`&&this.state!==`DROP`}triggerTacticalSignal(e=.85){this.tacticalSignalTimer=Math.max(this.tacticalSignalTimer,e)}startFleeToEvolve(e,t,n=!1){this.archetype===`grunt`&&this.isAlive&&(this.isAlerted=!0,this.state=`FLEE_EVOLVE`,this.role=`FLEE_EVOLVE`,this.targetX=e,this.targetZ=t,this.moveSpeed=n?5.6:5,this.fleeTimer=n?2.1:2.6,this.evolveDuration=n?4.3:5.4,this.evolveProgress=0,this.readyToMutate=!1,this.repathTimer=0)}assignCorpseFeeding(e,t){this.feedCorpseX=e,this.feedCorpseZ=t,this.hasFeedTarget=!0,this.idleBehavior=`FEED`,this.feedTimer=11+Math.random()*8,this.feedCycleTime=Math.random()*1.4,this.feedTearFiredInCycle=!1,this.targetX=e,this.targetZ=t}beginExecutionSequence(e,t=-1){this.isBeingExecuted=!0,this.execType=e,this.execWallSide=t,this.execProgress=0,this.execLegsSevered=!1,this.execHeadCrushed=!1,this.execHeadSevered=!1,this.execOnAllFours=!1,this.execStaggerRecoil=0,this.vx=0,this.vy=0,this.vz=0,this.y=0,this.currentSpeed=0}clearExecutionFlags(){this.isBeingExecuted=!1,this.execType=null,this.execProgress=0,this.execLegsSevered=!1,this.execHeadCrushed=!1,this.execHeadSevered=!1,this.execOnAllFours=!1,this.execStaggerRecoil=0}alert(){!this.isAlerted&&this.isAlive&&(this.isAlerted=!0,this.isFeeding=!1,this.alertFlashTimer=1.1,this.state===`UNALERTED`&&(this.state=`MOVE`),this.repathTimer=0)}applyPoison(e,t){!this.isAlive||e<=0||(this.poisonStacks=Math.min(5,this.poisonStacks+1),this.poisonDpsPerStack=Math.max(this.poisonDpsPerStack,e),this.poisonTimer=Math.max(this.poisonTimer,t))}applySlow(e,t){!this.isAlive||e<=0||(this.slowFactor=Math.max(this.slowFactor,Math.min(.68,e)),this.slowTimer=Math.max(this.slowTimer,t))}applyShockVuln(e){!this.isAlive||e<=0||(this.shockVulnTimer=Math.max(this.shockVulnTimer,e))}invalidatePath(){this.repathTimer=0}applyDamage(e,t,n,r,i=0,a=!1,o=0,s,c,l=`physical`,u=`TORSO`,d=1){if(this.state===`DEAD`)return{killed:!1,becameExecutable:!1,countered:!1,blockedByShield:!1,interruptedEvolution:!1};if(this.isAlerted||this.alert(),this.state===`EXECUTABLE`)return this.kill(),{killed:!0,becameExecutable:!1,countered:!1,blockedByShield:!1,interruptedEvolution:!1};let f=this.state===`FLEE_EVOLVE`||this.state===`EVOLVING`;if(!f&&this.isShieldBlocking&&!a&&o<=0&&s!==void 0&&c!==void 0){let e=s-this.x,i=c-this.z,a=Math.hypot(e,i)||1,o=-Math.sin(this.facingYaw),l=-Math.cos(this.facingYaw);if(e/a*o+i/a*l>.25)return this.shieldFlashTimer=.22,this.vx+=n*.25,this.vz+=r*.25,this.stagger+=t*.2,{killed:!1,becameExecutable:!1,countered:!1,blockedByShield:!0,interruptedEvolution:!1}}this.hasShield&&this.shieldIntact&&(a||o>0||f)&&(this.shieldIntact=!1,this.shieldFlashTimer=.35);let p=(this.state===`WINDUP`||this.state===`LEAP_PREP`||this.state===`WALL_CLING`||this.state===`WALL_JUMP`||this.state===`LEAP`||this.state===`SIDESTEP`)&&(t>=42||a||o>0),m=this.shockVulnTimer>0?1.25:1,h=Math.round((p||f?e*1.55:e)*m);this.hp=Math.max(0,this.hp-h),this.stagger+=p?t*1.55:t,this.hitFlashTimer=.16,this.hitFlinchTimer=u===`LEGS`?.36:u===`HEAD`?.3:.24,this.hitFlinchZone=u,this.hitFlinchSide=d;let g=this.isElite?.52:this.chassis===`crusher`?.72:1;if(this.vx+=n*g*(p?1.25:1),this.vz+=r*g*(p?1.25:1),o>0&&(this.vy=Math.max(this.vy,o*(this.isElite?.55:1))),this.repathTimer=0,f)this.evolveProgress=0,this.readyToMutate=!1,this.stunTimer=Math.max(this.stunTimer,1.75),this.stunKind=l===`electric`?`electric`:`physical`;else if(p)this.shieldIntact=!1,this.stunTimer=Math.max(this.stunTimer,this.isElite?1.45:1.85),this.stunKind=l===`electric`?`electric`:`physical`;else if(i>0){let e=this.isElite?i*.65:i;this.stunTimer=Math.max(this.stunTimer,e),this.stunKind=l===`electric`?`electric`:`physical`}if(this.archetype===`roller`)return this.hp<=0||p?(this.kill(),{killed:!0,becameExecutable:!1,countered:p,blockedByShield:!1,interruptedEvolution:!1}):(this.stunTimer>0&&(this.state=`STUNNED`),{killed:!1,becameExecutable:!1,countered:!1,blockedByShield:!1,interruptedEvolution:!1});if(this.hp<=0)return this.hp=0,this.shieldIntact=!1,this.evolveProgress=0,this.readyToMutate=!1,this.y=0,this.vy=0,this.enterExecutable(this.isElite?7.5:6.5),{killed:!1,becameExecutable:!0,countered:p,blockedByShield:!1,interruptedEvolution:f};let _=this.isElite&&(this.state===`LEAP`||this.state===`WALL_JUMP`||this.state===`WALL_APPROACH`||this.state===`WALL_CLING`);return f||p?(this.state=`STUNNED`,this.y>.2&&(this.vy=Math.min(this.vy,-2.5))):this.stagger>=this.staggerThreshold?(this.stagger=0,this.stunTimer=Math.max(this.stunTimer,this.isElite?1.05:.85),this.stunKind=`physical`,this.state=`STUNNED`):this.stunTimer>0&&!_?this.state=`STUNNED`:!this.isElite&&t>=55&&this.state===`WINDUP`&&(this.state=`RECOVER`,this.stateDuration=.45,this.stateTimer=.45),{killed:!1,becameExecutable:!1,countered:p,blockedByShield:!1,interruptedEvolution:f}}enterExecutable(e=6.5){this.state=`EXECUTABLE`,this.executableTimer=e,this.stagger=0,this.stunTimer=0}kill(){this.hp=0,this.state=`DEAD`,this.respawnTimer=this.autoRespawn?this.isElite?14:6.5:9999,this.vx=0,this.vy=0,this.vz=0,this.currentSpeed=0,this.evolveProgress=0,this.readyToMutate=!1,this.poisonStacks=0,this.poisonTimer=0,this.slowTimer=0,this.slowFactor=0,this.shockVulnTimer=0,this.tacticalSignalTimer=0,this.path.length=0,this.clearExecutionFlags()}update(e,t,n,r,i,a,o,s,c,l,u,d){if(this.hitFlashTimer>0&&(this.hitFlashTimer=Math.max(0,this.hitFlashTimer-e)),this.hitFlinchTimer>0&&(this.hitFlinchTimer=Math.max(0,this.hitFlinchTimer-e)),this.shieldFlashTimer>0&&(this.shieldFlashTimer=Math.max(0,this.shieldFlashTimer-e)),this.alertFlashTimer>0&&(this.alertFlashTimer=Math.max(0,this.alertFlashTimer-e)),this.attackCooldown>0&&(this.attackCooldown=Math.max(0,this.attackCooldown-e)),this.leapCooldown>0&&(this.leapCooldown=Math.max(0,this.leapCooldown-e)),this.wallJumpCooldown>0&&(this.wallJumpCooldown=Math.max(0,this.wallJumpCooldown-e)),this.sidestepCooldown>0&&(this.sidestepCooldown=Math.max(0,this.sidestepCooldown-e)),this.tacticalSignalTimer>0&&(this.tacticalSignalTimer=Math.max(0,this.tacticalSignalTimer-e)),this.execStaggerRecoil>0&&(this.execStaggerRecoil=Math.max(0,this.execStaggerRecoil-e*4.5)),this.breathPhase+=e*(this.isAlerted?3.8:2.1),this.searchSweepPhase+=e*2.4,this.twitchCooldown-=e,this.twitchCooldown<=0?(this.twitchCooldown=.75+Math.random()*1.9,this.headTwitchYaw=(Math.random()-.5)*.52,this.headTwitchRoll=(Math.random()-.5)*.42):(this.headTwitchYaw*=Math.max(0,1-6.5*e),this.headTwitchRoll*=Math.max(0,1-6.5*e)),this.slowTimer>0&&(this.slowTimer=Math.max(0,this.slowTimer-e),this.slowTimer<=0&&(this.slowFactor=0)),this.shockVulnTimer>0&&(this.shockVulnTimer=Math.max(0,this.shockVulnTimer-e)),this.isBeingExecuted)return;if(this.isAlive&&this.poisonTimer>0&&this.poisonStacks>0&&this.state!==`EXECUTABLE`){if(this.poisonTimer=Math.max(0,this.poisonTimer-e),this.poisonTickAccum+=e,this.poisonTickAccum>=.45){this.poisonTickAccum-=.45;let e=Math.max(2,Math.round(this.poisonStacks*this.poisonDpsPerStack*.45));this.hp=Math.max(0,this.hp-e);let t=!1;this.hp<=0&&(this.hp=0,this.shieldIntact=!1,this.archetype===`roller`?this.kill():(this.enterExecutable(this.isElite?7.5:6.5),t=!0)),l?.(this,e,t)}this.poisonTimer<=0&&(this.poisonStacks=0)}if(this.state===`DEAD`){this.autoRespawn&&(this.respawnTimer-=e,this.respawnTimer<=0&&this.reset());return}if(this.state===`DROP`){this.vy-=22*e,this.y+=this.vy*e,this.x+=this.vx*e,this.z+=this.vz*e,this.rollAngle+=e*12;let n=t.resolveCircle(this.x,this.z,Math.max(0,this.y),this.radius,this.vx,this.vz);this.x=n.x,this.z=n.z,this.vx=n.vx,this.vz=n.vz,this.y<=n.groundY&&(this.y=n.groundY,!this.hasBounced&&Math.abs(this.vy)>4.5?(this.hasBounced=!0,this.vy=4.2):(this.vy=0,this.state=`MOVE`,this.repathTimer=0));return}if(this.state===`UNALERTED`){this.idleLookTimer+=e;let s=0,c=0;if(this.idleBehavior===`FEED`&&this.hasFeedTarget){let t=Math.hypot(this.feedCorpseX-this.x,this.feedCorpseZ-this.z),r=Math.atan2(-(this.feedCorpseX-this.x),-(this.feedCorpseZ-this.z));if(t>1.25){this.isFeeding=!1,this.targetX=this.feedCorpseX,this.targetZ=this.feedCorpseZ;let t=this.followNavPath(e,n,o);s=t.dirX*1.45,c=t.dirZ*1.45,Math.hypot(t.dirX,t.dirZ)>.05&&(this.facingYaw=this.lerpAngle(this.facingYaw,Math.atan2(-t.dirX,-t.dirZ),Math.min(1,6*e)))}else this.isFeeding=!0,this.facingYaw=this.lerpAngle(this.facingYaw,r,Math.min(1,5*e)),this.feedTimer-=e,this.feedCycleTime+=e,!this.feedTearFiredInCycle&&this.feedCycleTime>=1.48&&(this.feedTearFiredInCycle=!0,d?.(this.feedCorpseX,this.feedCorpseZ)),this.feedCycleTime>=2.8&&(this.feedCycleTime-=2.8,this.feedTearFiredInCycle=!1),this.feedTimer<=0&&(this.isFeeding=!1,this.hasFeedTarget=!1,this.idleBehavior=`ROAM`,this.roamTimer=.2)}else{if(this.isFeeding=!1,this.roamTimer-=e,this.archetype===`grunt`&&u&&u.length>0&&this.roamTimer<=0){let e=null,t=5.8;for(let n of u){let r=Math.hypot(n.x-this.x,n.z-this.z);r<t&&(t=r,e=n)}e&&Math.random()<.45&&this.assignCorpseFeeding(e.x,e.z)}if(this.idleBehavior!==`FEED`){if(this.roamTimer<=0){if(this.idleBehavior===`IDLE`){let e=Math.random()*Math.PI*2,t=3.2+Math.random()*5.2,r=n.snapToWalkable(this.spawnX+Math.cos(e)*t,this.spawnZ+Math.sin(e)*t);this.roamGoalX=r.x,this.roamGoalZ=r.z,this.targetX=r.x,this.targetZ=r.z,this.idleBehavior=`ROAM`,this.roamTimer=3.6+Math.random()*3.2}else this.idleBehavior=`IDLE`,this.roamTimer=1.6+Math.random()*2.4}if(this.idleBehavior===`ROAM`){if(Math.hypot(this.roamGoalX-this.x,this.roamGoalZ-this.z)<.9)this.idleBehavior=`IDLE`,this.roamTimer=1.8+Math.random()*2.2;else{this.targetX=this.roamGoalX,this.targetZ=this.roamGoalZ;let t=this.followNavPath(e,n,o),r=this.isElite?1.85:this.chassis===`stalker`?1.7:1.32;s=t.dirX*r,c=t.dirZ*r,Math.hypot(t.dirX,t.dirZ)>.05&&(this.facingYaw=this.lerpAngle(this.facingYaw,Math.atan2(-t.dirX,-t.dirZ),Math.min(1,5.5*e)))}}else this.facingYaw+=Math.sin(this.idleLookTimer*.9+this.spawnX)*.45*e}}if(Math.hypot(s,c)>.05){let n=t.resolveCircle(this.x+s*e,this.z+c*e,0,this.radius,s,c);this.x=this.rangeConfinedMaxX===null?n.x:Math.min(this.rangeConfinedMaxX,n.x),this.z=n.z,this.currentSpeed=Math.hypot(s,c),this.animPhase+=e*this.currentSpeed*2.1}else this.currentSpeed=0;let l=i-this.x,f=a-this.z,p=Math.hypot(l,f),m=-Math.sin(this.facingYaw),h=-Math.cos(this.facingYaw),g=p>.01?(l*m+f*h)/p:1,_=this.isElite?34:this.isFeeding?13.5:21,v=this.isElite?.15:this.isFeeding?.58:.36,y=this.isElite?11.5:this.isFeeding?4.4:6;(p<=_&&g>=v||p<=y)&&n.hasClearLine(this.x,this.z,i,a,this.isElite?2.4:1.45)&&(this.alert(),r.propagateAlert(this.x,this.z,o,this.isElite?18:13.5));return}if(this.isDummy){(this.y>0||this.vy>0)&&(this.vy-=21*e,this.y+=this.vy*e,this.y<=0&&(this.y=0,this.vy=0)),this.stunTimer>0&&(this.stunTimer=Math.max(0,this.stunTimer-e),this.stunTimer<=0&&this.state===`STUNNED`&&(this.stunKind=`none`,this.state=`MOVE`)),this.state===`EXECUTABLE`&&(this.executableTimer-=e,this.executableTimer<=0&&(this.hp=Math.max(24,Math.round(this.maxHp*.35)),this.state=`MOVE`));let n=this.x+this.vx*e,r=this.z+this.vz*e,o=t.resolveCircle(n,r,Math.max(0,this.y),this.radius,this.vx,this.vz);this.x=this.rangeConfinedMaxX===null?o.x:Math.min(this.rangeConfinedMaxX,o.x),this.z=o.z,this.vx*=Math.max(0,1-10.5*e),this.vz*=Math.max(0,1-10.5*e),this.currentSpeed=0,this.facingYaw=this.lerpAngle(this.facingYaw,Math.atan2(-(i-this.x),-(a-this.z)),Math.min(1,5*e));return}if(this.state===`FLEE_EVOLVE`){this.fleeTimer-=e;let r=this.followNavPath(e,n,o),i=r.dirX*this.moveSpeed,a=r.dirZ*this.moveSpeed;Math.hypot(r.dirX,r.dirZ)>.05&&(this.facingYaw=this.lerpAngle(this.facingYaw,Math.atan2(-r.dirX,-r.dirZ),Math.min(1,12*e)));let s=this.x+(i+this.vx)*e,c=this.z+(a+this.vz)*e,l=t.resolveCircle(s,c,Math.max(0,this.y),this.radius,i+this.vx,a+this.vz);this.x=l.x,this.z=l.z,this.vx*=Math.max(0,1-10*e),this.vz*=Math.max(0,1-10*e),this.currentSpeed=Math.hypot(i,a),this.animPhase+=e*this.currentSpeed*2.8,(Math.hypot(this.targetX-this.x,this.targetZ-this.z)<1.8||this.fleeTimer<=0)&&(this.state=`EVOLVING`,this.evolveProgress=0,this.currentSpeed=0,this.vx=0,this.vz=0);return}if(this.state===`EVOLVING`){this.currentSpeed=0,this.facingYaw=this.lerpAngle(this.facingYaw,Math.atan2(-(i-this.x),-(a-this.z)),Math.min(1,5*e)),this.evolveProgress=Math.min(1,this.evolveProgress+e/this.evolveDuration),this.evolveProgress>=1&&(this.readyToMutate=!0);return}if(this.isElite&&this.updateEliteSpecialStates(e,t,i,a,s,c))return;(this.y>0||this.vy>0)&&(this.vy-=21*e,this.y+=this.vy*e,this.y<=0&&(this.y=0,this.vy=0)),this.stunTimer>0&&(this.stunTimer=Math.max(0,this.stunTimer-e),this.stunTimer<=0&&this.state===`STUNNED`&&(this.stunKind=`none`,this.state=`MOVE`,this.repathTimer=0)),this.state===`EXECUTABLE`&&(this.executableTimer-=e,this.executableTimer<=0&&(this.hp=Math.max(24,Math.round(this.maxHp*.22)),this.state=`MOVE`));let f=0,p=0,m=i-this.x,h=a-this.z,g=Math.hypot(m,h),_=Math.atan2(-m,-h),v=g<(this.isElite?7:5.2)&&n.hasClearLine(this.x,this.z,i,a,.55),y=this.archetype===`grunt`&&(this.role===`PERIMETER`||this.role===`HOLD`),b=this.role===`SEARCH`,x=this.facingYaw;if(this.state===`SIDESTEP`){this.stateTimer-=e;let t=m/Math.max(.01,g),n=h/Math.max(.01,g),r=-n*this.sidestepDir,i=t*this.sidestepDir,a=8.4*(1-this.slowFactor);f=(r*.86+t*.48)*a,p=(i*.86+n*.48)*a,this.facingYaw=this.lerpAngle(this.facingYaw,_,Math.min(1,14*e)),this.bodyBankRoll+=(this.sidestepDir*.36-this.bodyBankRoll)*Math.min(1,14*e),this.stateTimer<=0&&(this.state=`MOVE`)}else if(this.state===`MOVE`&&this.y<=.08){if(this.isElite&&this.tryStartEliteMobility(t,n,i,a,g))return;if(this.chassis===`stalker`&&!y&&!b&&v&&g>=3.3&&g<=6.8&&this.sidestepCooldown<=0&&(this.state=`SIDESTEP`,this.stateDuration=.28,this.stateTimer=.28,this.sidestepCooldown=Math.max(1.8,3.1/this.tempoScale),this.sidestepDir=Math.random()<.5?1:-1),!y&&!b&&v&&g<=this.attackRange+.18&&this.attackCooldown<=0&&r.tryAcquireAttackToken(this))this.state=`WINDUP`,this.stateDuration=this.windupDuration,this.stateTimer=this.windupDuration,this.didDealDamage=!1,this.facingYaw=_;else if(y&&g<7.4){let t=m/Math.max(.01,g),n=h/Math.max(.01,g),r=-n*this.strafeSign,i=t*this.strafeSign,a=g<5.6?-.95:-.45,o=3.1*(1-this.slowFactor);f=(t*a+r*.92)*o,p=(n*a+i*.92)*o,this.facingYaw=this.lerpAngle(this.facingYaw,_,Math.min(1,10*e))}else if(this.archetype===`grunt`&&!y&&!b&&v&&g<=this.attackRange+.75&&this.role!==`FLANK`&&this.role!==`SURGE`&&this.role!==`HUNT`){let t=m/Math.max(.01,g),n=h/Math.max(.01,g),r=-n*this.strafeSign,i=t*this.strafeSign,a=this.attackRange-.12,o=g<a-.35?-.55:g>a+.35?.45:0,s=(this.chassis===`stalker`?2.4:1.75)*(1-this.slowFactor);f=(r+t*o)*s,p=(i+n*o)*s,this.facingYaw=this.lerpAngle(this.facingYaw,_,Math.min(1,10*e))}else{let t=this.followNavPath(e,n,o),r=this.moveSpeed*(1-this.slowFactor);f=t.dirX*r,p=t.dirZ*r;let i;i=b?(Math.hypot(t.dirX,t.dirZ)>.05?Math.atan2(-t.dirX,-t.dirZ):_)+Math.sin(this.searchSweepPhase+this.breathPhase*.5)*.78:this.isElite||y||v&&g<5?_:Math.hypot(t.dirX,t.dirZ)>.05?Math.atan2(-t.dirX,-t.dirZ):_,this.facingYaw=this.lerpAngle(this.facingYaw,i,Math.min(1,(b?6.5:11)*e))}}else if(this.state===`WINDUP`){if(this.facingYaw=this.lerpAngle(this.facingYaw,_,Math.min(1,8*e)),this.stateTimer-=e*(1-this.slowFactor*.65),this.stateTimer<=0&&(this.state=`ATTACK`,this.stateDuration=.22,this.stateTimer=.22,g>.1)){let e=this.archetype===`roller`||this.isElite?8.8:this.chassis===`stalker`?7.2:this.chassis===`crusher`?5.8:4.4;this.vx+=m/g*e,this.vz+=h/g*e}}else if(this.state===`ATTACK`){if(this.stateTimer-=e,!this.didDealDamage&&v&&g<=this.attackRange+.68&&(this.didDealDamage=!0,s(this.attackDamage,this.x,this.z)),this.stateTimer<=0){r.releaseAttackToken(this.id),this.state=`RECOVER`;let e=this.archetype===`roller`?.62:this.isElite?.48:this.chassis===`stalker`?.45:this.chassis===`crusher`?.78:.65;this.stateDuration=Math.max(.32,e/this.tempoScale),this.stateTimer=this.stateDuration;let t=this.archetype===`roller`?1.2:this.isElite?.86:this.chassis===`stalker`?.95:this.chassis===`crusher`?1.45:1.25;this.attackCooldown=Math.max(.55,t/this.tempoScale)}}else this.state===`RECOVER`&&(this.facingYaw=this.lerpAngle(this.facingYaw,_,Math.min(1,6*e)),this.stateTimer-=e,this.stateTimer<=0&&(this.state=`MOVE`));if(this.state!==`SIDESTEP`){let t=this.facingYaw-x;t>Math.PI&&(t-=Math.PI*2),t<-Math.PI&&(t+=Math.PI*2);let n=Math.max(-.28,Math.min(.28,t/Math.max(.008,e)*.045));this.bodyBankRoll+=(n-this.bodyBankRoll)*Math.min(1,9*e)}let S=Math.min(1,10.5*e);this.smoothMoveVx+=(f-this.smoothMoveVx)*S,this.smoothMoveVz+=(p-this.smoothMoveVz)*S;let C=this.smoothMoveVx+this.vx,w=this.smoothMoveVz+this.vz,T=this.x+C*e,E=this.z+w*e,D=t.resolveCircle(T,E,Math.max(0,this.y),this.radius,C,w);this.x=this.rangeConfinedMaxX===null?D.x:Math.min(this.rangeConfinedMaxX,D.x),this.z=D.z;let O=Math.hypot(this.vx,this.vz);this.archetype!==`roller`&&D.hitSolid&&O>5&&this.state!==`EXECUTABLE`&&(this.hp=Math.max(0,this.hp-18),this.hitFlashTimer=.14,this.hp<=0?(this.shieldIntact=!1,this.enterExecutable(this.isElite?7.5:6.5)):this.isElite||(this.stunTimer=Math.max(this.stunTimer,.75),this.stunKind=`physical`,this.state=`STUNNED`));let k=Math.max(0,1-10.5*e);if(this.vx*=k,this.vz*=k,Math.hypot(this.vx,this.vz)<.05&&(this.vx=0,this.vz=0),this.currentSpeed=Math.hypot(f,p),this.currentSpeed>.25){let t=this.isElite?1.85:this.chassis===`stalker`?2.85:this.chassis===`crusher`?1.95:2.35;this.animPhase+=e*this.currentSpeed*t,this.rollAngle+=e*this.currentSpeed*2.3}}tryStartEliteMobility(e,t,n,r,i){if(this.wallJumpCooldown<=0&&i>=5.2&&i<=21){let t=e.findWallNormal(this.x,this.z,0,4.8);if(t)return this.wallNormalX=t.nx,this.wallNormalZ=t.nz,this.state=`WALL_APPROACH`,this.wallApproachTimer=.52,this.vx=-t.nx*10.2,this.vz=-t.nz*10.2,this.vy=6.8,this.facingYaw=Math.atan2(-t.nx,-t.nz),this.currentSpeed=0,!0}let a=i>3.2&&i<=15&&!t.hasClearLine(this.x,this.z,n,r,.55)&&t.hasClearLine(this.x,this.z,n,r,1.45);return this.leapCooldown<=0&&(a||i>=5.8&&i<=15)?(this.state=`LEAP_PREP`,this.stateDuration=.28,this.stateTimer=.28,this.vx=0,this.vz=0,this.facingYaw=Math.atan2(-(n-this.x),-(r-this.z)),this.currentSpeed=0,!0):!1}updateEliteSpecialStates(e,t,n,r,i,a){let o=n-this.x,s=r-this.z,c=Math.hypot(o,s),l=Math.atan2(-o,-s);if(this.state===`LEAP_PREP`){if(this.facingYaw=this.lerpAngle(this.facingYaw,l,Math.min(1,14*e)),this.stateTimer-=e,this.stateTimer<=0){this.state=`LEAP`,this.isWallJumpPounce=!1,this.didDealDamage=!1;let e=Math.max(.1,c),t=Math.min(15.2,Math.max(9.8,c*1.28));this.vx=o/e*t,this.vz=s/e*t,this.vy=9.4,this.leapCooldown=Math.max(2.6,4.2/this.tempoScale),a?.({kind:`leap_launch`,x:this.x,y:.2,z:this.z})}return!0}if(this.state===`WALL_APPROACH`){this.wallApproachTimer-=e,this.vy-=19.5*e;let n=this.x+this.vx*e,r=this.z+this.vz*e,i=Math.max(0,this.y+this.vy*e),o=t.resolveCircle(n,r,i,this.radius,this.vx,this.vz);this.x=o.x,this.z=o.z,this.y=i;let s=t.findWallNormal(this.x,this.z,this.y,this.radius+.42);return s&&(o.hitSolid||this.y>=.55)?(this.wallNormalX=s.nx,this.wallNormalZ=s.nz,this.y=Math.max(1.05,Math.min(2.6,this.y)),this.vx=0,this.vy=0,this.vz=0,this.facingYaw=Math.atan2(-s.nx,-s.nz),this.state=`WALL_CLING`,this.stateDuration=.34,this.stateTimer=.34,a?.({kind:`wall_cling`,x:this.x-s.nx*.45,y:this.y+.35,z:this.z-s.nz*.45,nx:s.nx,nz:s.nz}),!0):((this.wallApproachTimer<=0||this.y<=o.groundY&&this.vy<=0)&&(this.y=o.groundY,this.vy=0,this.state=`MOVE`,this.wallJumpCooldown=2),!0)}if(this.state===`WALL_CLING`){if(this.stateTimer-=e,this.vx=0,this.vy=0,this.vz=0,this.facingYaw=Math.atan2(-this.wallNormalX,-this.wallNormalZ),this.stateTimer<=0){this.state=`WALL_JUMP`,this.isWallJumpPounce=!0,this.didDealDamage=!1,this.wallJumpCooldown=Math.max(3.4,5.2/this.tempoScale);let e=Math.max(.1,c),t=o/e,n=s/e,r=t*15.8+this.wallNormalX*4.5,i=n*15.8+this.wallNormalZ*4.5,u=Math.hypot(r,i)||1,d=Math.min(18.8,Math.max(13.8,c*1.42));r=r/u*d,i=i/u*d,this.vx=r,this.vz=i,this.vy=7.2,this.facingYaw=l,a?.({kind:`wall_kick`,x:this.x-this.wallNormalX*.45,y:this.y+.3,z:this.z-this.wallNormalZ*.45,nx:this.wallNormalX,nz:this.wallNormalZ})}return!0}if(this.state===`LEAP`||this.state===`WALL_JUMP`){this.facingYaw=this.lerpAngle(this.facingYaw,l,Math.min(1,8*e)),this.vy-=22*e;let n=this.x+this.vx*e,r=this.z+this.vz*e,o=this.y+this.vy*e,s=t.resolveCircle(n,r,Math.max(0,Math.max(this.y,o)),this.radius,this.vx,this.vz);return this.x=s.x,this.z=s.z,this.vx=s.vx,this.vz=s.vz,o<=s.groundY&&this.vy<=0?(this.y=s.groundY,this.vy=0,this.vx*=.25,this.vz*=.25,a?.({kind:`leap_land`,x:this.x,y:this.y+.08,z:this.z}),!this.didDealDamage&&c<=3.7&&(this.didDealDamage=!0,i(this.isWallJumpPounce?30:26,this.x,this.z)),this.state=`RECOVER`,this.stateDuration=.44,this.stateTimer=.44,this.attackCooldown=Math.max(.55,.85/this.tempoScale)):this.y=Math.max(0,o),!0}return!1}followNavPath(e,t,n){if(this.repathTimer-=e,this.stuckCheckTimer+=e,this.stuckCheckTimer>=.45){let e=Math.hypot(this.x-this.lastCheckX,this.z-this.lastCheckZ),n=Math.hypot(this.targetX-this.x,this.targetZ-this.z);if(e<.15&&n>1.35){this.repathTimer=0;let e=t.snapToWalkable(this.x,this.z),n=e.x-this.x,r=e.z-this.z,i=Math.hypot(n,r);i>.15&&(this.vx+=n/i*2.2,this.vz+=r/i*2.2)}this.lastCheckX=this.x,this.lastCheckZ=this.z,this.stuckCheckTimer=0}let r=Math.hypot(this.targetX-this.lastPathGoalX,this.targetZ-this.lastPathGoalZ);for((this.repathTimer<=0||r>1.8||this.pathIndex>=this.path.length)&&(this.path=t.findPath(this.x,this.z,this.targetX,this.targetZ),this.pathIndex=0,this.lastPathGoalX=this.targetX,this.lastPathGoalZ=this.targetZ,this.repathTimer=.28+(this.strafeSign>0?.05:0));this.pathIndex<this.path.length;){let e=this.path[this.pathIndex];if(Math.hypot(e.x-this.x,e.z-this.z)<(this.isElite?1:.78))this.pathIndex++;else break}if(this.pathIndex>=this.path.length)return{dirX:0,dirZ:0};let i=this.path[this.pathIndex],a=i.x-this.x,o=i.z-this.z,s=Math.hypot(a,o);if(s<.05)return{dirX:0,dirZ:0};a/=s,o/=s;let c=this.role===`PERIMETER`||this.role===`FLANK`||this.role===`SEARCH`,l=c?2.2:1.05,u=0,d=0;for(let e of n){if(e===this||!e.isAlive)continue;let t=this.x-e.x,n=this.z-e.z,r=Math.hypot(t,n),i=this.radius+e.radius+l;if(r>.001&&r<i){let e=((i-r)/i)**1.35;u+=t/r*e,d+=n/r*e}}let f=Math.hypot(u,d);if(f>.001){let e=Math.min(c?.82:.65,f*.75),t=u/f*e,n=d/f*e,r=t*a+n*o;if(r<-.25){let e=-o*this.strafeSign,i=a*this.strafeSign;t=t-a*r*.85+e*.45,n=n-o*r*.85+i*.45}a+=t,o+=n}let p=Math.hypot(a,o);return p<.001?{dirX:0,dirZ:0}:{dirX:a/p,dirZ:o/p}}lerpAngle(e,t,n){let r=(t-e+Math.PI)%(Math.PI*2)-Math.PI;return r<-Math.PI&&(r+=Math.PI*2),e+r*n}reset(){this.x=this.spawnX,this.y=0,this.z=this.spawnZ,this.lastCheckX=this.spawnX,this.lastCheckZ=this.spawnZ,this.facingYaw=this.spawnYaw,this.vx=0,this.vy=0,this.vz=0,this.hp=this.maxHp,this.stagger=0,this.shieldIntact=this.hasShield,this.isAlerted=this.archetype===`roller`,this.state=this.isAlerted?`MOVE`:`UNALERTED`,this.role=this.isAlerted?`RUSH`:`IDLE`,this.stunTimer=0,this.stunKind=`none`,this.executableTimer=0,this.hitFlashTimer=0,this.alertFlashTimer=0,this.attackCooldown=.8,this.leapCooldown=2,this.wallJumpCooldown=3.2,this.sidestepCooldown=2,this.evolveProgress=0,this.readyToMutate=!1,this.poisonStacks=0,this.poisonTimer=0,this.slowTimer=0,this.slowFactor=0,this.shockVulnTimer=0,this.tacticalSignalTimer=0,this.path.length=0,this.repathTimer=0,this.clearExecutionFlags()}},s=class{vents=[];activeAttackers=new Set;globalAttackBreather=0;roomWidth=38;roomDepth=54;stageLevel=1;eliteWasActive=!1;eliteDownSurgeTimer=0;evolveTriggerCooldown=7.5;perimeterOrbitAngle=0;tacticalShiftTimer=4.5;encircleSpinDir=1;lastKnownX=0;lastKnownZ=0;hasLastKnown=!1;losLostTimer=0;wasSearching=!1;endgameTriggered=!1;encircleAnnounced=!1;combatEngagedOnce=!1;rollerSpawnTimer=11;rollerSeq=0;maxActiveRollers=1;summary={alertedCount:0,unalertedCount:0,engagedCount:0,perimeterCount:0,searchingCount:0,rollerCount:0,eliteState:`NONE`,tacticalMode:`STANDBY`,evolvingProgress:0,isEndgameHunt:!1};setVents(e,t=38,n=54,r=1){this.vents.length=0,this.vents.push(...e),this.roomWidth=t,this.roomDepth=n,this.stageLevel=Math.max(1,r)}reset(){this.activeAttackers.clear(),this.globalAttackBreather=0,this.eliteWasActive=!1,this.eliteDownSurgeTimer=0,this.evolveTriggerCooldown=7,this.tacticalShiftTimer=4.2,this.encircleSpinDir=1,this.hasLastKnown=!1,this.losLostTimer=0,this.wasSearching=!1,this.endgameTriggered=!1,this.encircleAnnounced=!1,this.combatEngagedOnce=!1,this.rollerSpawnTimer=11}propagateAlert(e,t,n,r=13){this.combatEngagedOnce=!0;for(let i of n){if(!i.isAlive||i.isAlerted)continue;let n=i.isElite?r*1.5:r;Math.hypot(i.x-e,i.z-t)<=n&&i.alert()}}tryAcquireAttackToken(e){if(e.archetype===`roller`||e.archetype===`elite`)return!0;if(e.role===`PERIMETER`||e.role===`HOLD`||e.role===`SEARCH`||e.role===`FLEE_EVOLVE`)return!1;if(this.activeAttackers.has(e.id))return!0;if(this.globalAttackBreather>0)return!1;let t=Math.floor((Math.max(1,this.stageLevel)-1)/3)+1,n=this.summary.tacticalMode===`ELITE_DOWN_SURGE`||this.summary.tacticalMode===`ENDGAME_HUNT`,r=n?Math.min(3,t+1):t>=2?2:1;if(this.activeAttackers.size>=r)return!1;this.activeAttackers.add(e.id);let i=n?.44:.78,a=1+Math.min(8,this.stageLevel-1)*.08;return this.globalAttackBreather=Math.max(.28,i/a),!0}releaseAttackToken(e){this.activeAttackers.delete(e)}update(e,t,n,r,i,a,s){let c=Math.floor((Math.max(1,this.stageLevel)-1)/3)+1,l=1+Math.min(8,this.stageLevel-1)*.032;this.globalAttackBreather>0&&(this.globalAttackBreather=Math.max(0,this.globalAttackBreather-e)),this.eliteDownSurgeTimer>0&&(this.eliteDownSurgeTimer=Math.max(0,this.eliteDownSurgeTimer-e)),this.evolveTriggerCooldown>0&&(this.evolveTriggerCooldown=Math.max(0,this.evolveTriggerCooldown-e)),this.tacticalShiftTimer-=e;let u=!1;this.tacticalShiftTimer<=0&&(this.tacticalShiftTimer=Math.max(2.4,5.2-c*.85),this.encircleSpinDir*=-1,u=!0),this.perimeterOrbitAngle+=e*(.28+c*.08)*this.encircleSpinDir;let d=new Set;for(let e of i)e.isAlive&&(e.state===`WINDUP`||e.state===`ATTACK`)&&d.add(e.id);for(let e of Array.from(this.activeAttackers))d.has(e)||this.activeAttackers.delete(e);let f=i.filter(e=>e.isAlive&&e.archetype!==`roller`),p=f.some(e=>e.isAlerted);p&&(this.combatEngagedOnce=!0);let m=this.combatEngagedOnce&&f.length>0&&f.length<=3;if(m&&!this.endgameTriggered){this.endgameTriggered=!0;for(let e of f)e.alert(),e.triggerTacticalSignal(1.1);this.evolveTriggerCooldown=Math.min(this.evolveTriggerCooldown,1.4),s?.onEndgameHuntStarted?.()}let h=!1;for(let e of f)if(e.isAlerted&&Math.hypot(t-e.x,n-e.z)<=27&&a.hasClearLine(e.x,e.z,t,n,1.45)){h=!0;break}h||m?(this.lastKnownX=t,this.lastKnownZ=n,this.hasLastKnown=!0,this.losLostTimer=0):p&&this.hasLastKnown&&(this.losLostTimer+=e);let g=!m&&p&&this.hasLastKnown&&this.losLostTimer>=1.5;if(g&&!this.wasSearching){s?.onSearchSpreadStarted?.();for(let e of f)e.isAlerted&&e.triggerTacticalSignal(.95)}this.wasSearching=g;let _=-Math.sin(r),v=-Math.cos(r),y=Math.cos(r),b=-Math.sin(r),x=[],S=0,C=0,w=!1,T=!1,E=0,D=0,O=`NONE`,k=null;for(let e of i)if(e.isAlive){if(e.archetype===`elite`){if(C++,m&&!e.isAlerted&&e.alert(),!e.isAlerted){D++,e.role=`IDLE`,O===`NONE`&&(O=`STALKING`);continue}if(E++,e.role=g?`SEARCH`:`APEX`,g){let t=a.snapToWalkable(this.lastKnownX+Math.cos(this.perimeterOrbitAngle)*4.5,this.lastKnownZ+Math.sin(this.perimeterOrbitAngle)*4.5);e.targetX=t.x,e.targetZ=t.z,e.moveSpeed=5.2*l}else e.targetX=t,e.targetZ=n,e.moveSpeed=(m?6.2:5.65)*l;e.isExecutable||e.state===`STUNNED`||e.isBeingExecuted?(T=!0,O=e.isExecutable?`EXECUTE!`:`STUNNED!`):(w=!0,O=e.state===`WALL_CLING`?`WALL CLING!`:e.state===`WALL_JUMP`?`WALL JUMP!`:e.state===`LEAP`||e.state===`LEAP_PREP`?`LEAPING!`:g?`SEARCHING`:`HUNTING`)}else e.archetype===`roller`?(S++,E++,e.role=`RUSH`,e.targetX=t,e.targetZ=n,e.moveSpeed=6.8*l):(m&&!e.isAlerted&&e.alert(),e.isAlerted?(E++,e.isFleeingOrEvolving?k=e:e.canParticipateInAI&&x.push({enemy:e,dist:Math.hypot(e.x-t,e.z-n)})):(D++,e.role=`IDLE`))}this.eliteWasActive&&(!w||T)&&(this.eliteDownSurgeTimer<=.2&&s?.onEliteSurgeStarted?.(),this.eliteDownSurgeTimer=4.6),this.eliteWasActive=w;let A=`STANDBY`;if(E>0&&(A=m?`ENDGAME_HUNT`:g?`SEARCH_SPREAD`:w&&!T?`ELITE_DUEL_YIELD`:T||this.eliteDownSurgeTimer>0?`ELITE_DOWN_SURGE`:x.length>=4?`WIDE_ENCIRCLE`:`VALVE_SKIRMISH`),A===`WIDE_ENCIRCLE`&&!this.encircleAnnounced){this.encircleAnnounced=!0,s?.onEncircleStarted?.();for(let e of x)e.enemy.triggerTacticalSignal(.85)}let j=x.length>=4&&C<2,M=m&&x.length>=1&&C<2;if(!k&&this.evolveTriggerCooldown<=0&&(j||M)){x.sort((e,t)=>t.dist-e.dist);let e=x[0],r=m?4.2:6.8,i=!m||Math.random()<.78;if(e&&e.dist>=r&&i){let r=this.roomWidth*.5-4.8,i=this.roomDepth*.5-4.8,o=[[-r,-i],[r,-i],[-r,i],[r,i]],l=o[0],u=-1;for(let e of o){let r=Math.hypot(e[0]-t,e[1]-n);r>u&&(u=r,l=e)}let d=a.snapToWalkable(l[0],l[1]);e.enemy.startFleeToEvolve(d.x,d.z,m),k=e.enemy,this.evolveTriggerCooldown=m?8.5:Math.max(12,20-c*2.5),x.shift(),s?.onEvolutionStarted?.(e.enemy,m)}else m&&(this.evolveTriggerCooldown=2.6)}let N=+!!w,ee=0,te=0;if(A===`SEARCH_SPREAD`){let e=x.length,r=Math.atan2(n-this.lastKnownZ,t-this.lastKnownX);x.forEach((t,n)=>{let i=t.enemy;te++,i.role=`SEARCH`;let o=r+n/Math.max(1,e)*Math.PI*2+this.perimeterOrbitAngle*.5,s=n===0?2.2:n%2==1?6.8:10.6,c=Math.max(-this.roomWidth*.5+3.2,Math.min(this.roomWidth*.5-3.2,this.lastKnownX+Math.cos(o)*s)),d=Math.max(-this.roomDepth*.5+3.2,Math.min(this.roomDepth*.5-3.2,this.lastKnownZ+Math.sin(o)*s)),f=a.snapToWalkable(c,d);i.targetX=f.x,i.targetZ=f.z,i.moveSpeed=(i.chassis===`stalker`?4.4:3.25)*l,u&&n%2==0&&i.triggerTacticalSignal(.75)})}else if(A===`ENDGAME_HUNT`)x.forEach((e,i)=>{let o=e.enemy;N++,o.role=`HUNT`;let s=i/Math.max(1,x.length)*Math.PI*2+r+.6,c=i===0?1.4:2.6,u=a.snapToWalkable(t+Math.cos(s)*c,n+Math.sin(s)*c);o.targetX=u.x,o.targetZ=u.z,o.moveSpeed=(o.chassis===`stalker`?5.35:o.hasShield&&o.shieldIntact?3.85:4.55)*l});else{x.sort((e,t)=>{let n=e.enemy.chassis===`bulwark`?-3:e.enemy.chassis===`crusher`?-1.4:e.enemy.chassis===`stalker`?2.4:0,r=t.enemy.chassis===`bulwark`?-3:t.enemy.chassis===`crusher`?-1.4:t.enemy.chassis===`stalker`?2.4:0;return e.dist+n-(t.dist+r)});let e=A===`ELITE_DUEL_YIELD`?+(x.length>=4):c>=3||c===2?4:3,i=x.slice(0,e),o=x.slice(e);i.forEach((e,o)=>{let s=e.enemy;if(N++,A===`ELITE_DOWN_SURGE`){let e=o/Math.max(1,i.length)*Math.PI*2+r,c=a.snapToWalkable(t+Math.cos(e)*2.1,n+Math.sin(e)*2.1);s.role=`SURGE`,s.targetX=c.x,s.targetZ=c.z,s.moveSpeed=(s.chassis===`stalker`?5.1:s.hasShield&&s.shieldIntact?3.55:4.45)*l}else if(o===0||o===1&&s.chassis===`bulwark`){let e=o===0?0:1.9,r=a.snapToWalkable(t+_*1.9+y*e,n+v*1.9+b*e);s.role=`PRESSURE`,s.targetX=r.x,s.targetZ=r.z,s.moveSpeed=(s.hasShield&&s.shieldIntact?2.45:s.chassis===`crusher`?2.7:3)*l}else{let e=o%2==1?1:-1,r=t-_*2.2+y*e*5.4,i=n-v*2.2+b*e*5.4,c=a.snapToWalkable(r,i);s.role=`FLANK`,s.targetX=c.x,s.targetZ=c.z,s.moveSpeed=(s.chassis===`stalker`?4.95:3.9)*l,u&&s.triggerTacticalSignal(.8)}});let s=Math.atan2(v,_)+Math.PI,d=A===`ELITE_DUEL_YIELD`?10.6:9.2;o.forEach((e,r)=>{let i=e.enemy;ee++;let c=o.length<=1?0:r/(o.length-1)-.5,f=s+c*Math.PI*1.65+Math.sin(this.perimeterOrbitAngle+r*1.4)*.28,p=d+(r%2==0?1.4:-.6),m=a.snapToWalkable(t+Math.cos(f)*p,n+Math.sin(f)*p);i.role=`PERIMETER`,i.targetX=m.x,i.targetZ=m.z,i.moveSpeed=(i.chassis===`stalker`?3.8:2.95)*l,u&&r%2==0&&i.triggerTacticalSignal(.85)})}for(let t of this.vents)t.flashTimer>0&&(t.flashTimer=Math.max(0,t.flashTimer-e));let ne=f.length;if(E>0&&ne>0&&this.vents.length>0&&S<this.maxActiveRollers&&(this.rollerSpawnTimer-=e,this.rollerSpawnTimer<=0)){let e=this.vents[this.rollerSeq%this.vents.length];e.flashTimer=1.4;let t=new o(`roller-${++this.rollerSeq}`,`roller`,e.x+e.inwardX*1.1,e.z+e.inwardZ*1.1,0,e.y-.6,`standard`,`saw`,1+(c-1)*.3,this.stageLevel);t.vx=e.inwardX*6.5,t.vz=e.inwardZ*6.5,t.vy=-1.5,i.push(t),this.rollerSpawnTimer=Math.max(9.5,14.5-c*1.5)}for(let e=i.length-1;e>=0;e--)i[e].archetype===`roller`&&!i[e].isAlive&&i.splice(e,1);this.summary={alertedCount:E,unalertedCount:D,engagedCount:N,perimeterCount:ee,searchingCount:te,rollerCount:S,eliteState:O,tacticalMode:A,evolvingProgress:k?k.state===`EVOLVING`?Math.max(.05,k.evolveProgress):.01:0,isEndgameHunt:m}}},c=[{id:`regen_aegis`,name:`護盾`,tag:`再生`,desc:`+45 護盾 · 回充 12/s`,accent:`#38bdf8`,iconSvg:`<svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="2.2">
      <polygon points="40,7 68,20 64,52 40,73 16,52 12,20" fill="currentColor" fill-opacity="0.12"/>
      <polygon points="40,16 58,25 55,48 40,62 25,48 22,25" stroke-dasharray="4 3"/>
      <polygon points="40,26 49,40 40,54 31,40" fill="currentColor" fill-opacity="0.35"/>
      <line x1="40" y1="7" x2="40" y2="26"/>
    </svg>`},{id:`chain_arc_weapon`,name:`連鎖`,tag:`電弧`,desc:`近戰跳電 2 目標 · 麻痺`,accent:`#facc15`,iconSvg:`<svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="2.2">
      <circle cx="40" cy="40" r="30" stroke-dasharray="10 6" opacity="0.55"/>
      <polyline points="45,12 28,39 42,39 32,68" stroke-width="3" stroke-linejoin="miter"/>
      <polyline points="28,39 14,47" stroke-width="1.8"/>
      <polyline points="42,39 62,31" stroke-width="1.8"/>
      <circle cx="14" cy="47" r="3.5" fill="currentColor"/>
      <circle cx="62" cy="31" r="3.5" fill="currentColor"/>
    </svg>`},{id:`wall_quake_surge`,name:`撼地`,tag:`跑酷`,desc:`範圍 +45% · 聚怪 · 重置震地`,accent:`#f97316`,iconSvg:`<svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="2.2">
      <ellipse cx="40" cy="58" rx="30" ry="10" opacity="0.55"/>
      <ellipse cx="40" cy="58" rx="18" ry="6" fill="currentColor" fill-opacity="0.18"/>
      <polyline points="26,20 40,36 54,20" stroke-width="2.8"/>
      <polyline points="30,33 40,47 50,33" stroke-width="2.4"/>
      <line x1="40" y1="10" x2="40" y2="56" stroke-width="2.6"/>
    </svg>`},{id:`execution_detonate`,name:`血爆`,tag:`處決`,desc:`7.5m 震波 · 回滿電能`,accent:`#ef4444`,iconSvg:`<svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="2.2">
      <polygon points="40,8 46,29 68,20 52,37 72,46 50,48 56,70 40,54 24,70 30,48 8,46 28,37 12,20 34,29" fill="currentColor" fill-opacity="0.18"/>
      <circle cx="40" cy="41" r="9" fill="currentColor" fill-opacity="0.45"/>
    </svg>`},{id:`ricochet_storm`,name:`磁錘`,tag:`投擲`,desc:`懸停吸怪 · 折射 +1 彈`,accent:`#a855f7`,iconSvg:`<svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="2.2">
      <circle cx="40" cy="40" r="26" stroke-dasharray="14 6"/>
      <circle cx="40" cy="40" r="14" stroke-dasharray="6 5" opacity="0.7"/>
      <rect x="33" y="33" width="14" height="14" transform="rotate(45 40 40)" fill="currentColor" fill-opacity="0.35"/>
      <polyline points="14,16 32,32" stroke-width="2"/>
      <polyline points="66,64 48,48" stroke-width="2"/>
    </svg>`},{id:`vampiric_frenzy`,name:`嗜血`,tag:`攻速`,desc:`命中 +4 HP · 攻移速 +18%`,accent:`#f43f5e`,iconSvg:`<svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="2.2">
      <path d="M40,12 C54,30 60,42 60,51 A20,20 0 0,1 20,51 C20,42 26,30 40,12 Z" fill="currentColor" fill-opacity="0.16"/>
      <polyline points="18,22 62,62" stroke-width="2.6"/>
      <polyline points="62,22 18,62" stroke-width="2.6"/>
      <circle cx="40" cy="48" r="5" fill="currentColor"/>
    </svg>`},{id:`counter_overdrive`,name:`反擊`,tag:`破招`,desc:`破招震碎 6m 盾牌 · 群暈`,accent:`#fde047`,iconSvg:`<svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="2.2">
      <polygon points="40,10 64,40 40,70 16,40" fill="currentColor" fill-opacity="0.14"/>
      <polyline points="20,40 34,40 40,26 46,54 52,40 66,40" stroke-width="2.6"/>
      <line x1="12" y1="18" x2="24" y2="26"/>
      <line x1="68" y1="18" x2="56" y2="26"/>
      <line x1="12" y1="62" x2="24" y2="54"/>
      <line x1="68" y1="62" x2="56" y2="54"/>
    </svg>`},{id:`frost_shatter_nova`,name:`引爆`,tag:`異常`,desc:`重擊異常目標 · 5.5m 爆傷 45`,accent:`#2dd4bf`,iconSvg:`<svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="2.2">
      <polygon points="40,10 66,25 66,55 40,70 14,55 14,25" fill="currentColor" fill-opacity="0.12"/>
      <line x1="40" y1="10" x2="40" y2="70"/>
      <line x1="14" y1="25" x2="66" y2="55"/>
      <line x1="66" y1="25" x2="14" y2="55"/>
      <polygon points="40,28 50,40 40,52 30,40" fill="currentColor" fill-opacity="0.4"/>
    </svg>`}],l={id:`refuse_boon`,name:`空無一物`,tag:`棄選收益`,desc:`+110G · +30 HP · 掉金 +30%`,accent:`#eab308`,isRefuseOption:!0,iconSvg:`<svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="2.2">
    <circle cx="40" cy="40" r="24" stroke-dasharray="5 5" opacity="0.8"/>
    <line x1="18" y1="62" x2="62" y2="18" stroke-width="2.8"/>
    <polygon points="40,29 51,40 40,51 29,40" fill="currentColor" fill-opacity="0.16"/>
  </svg>`},u={embrace_barrage:{id:`embrace_barrage`,name:`爆裂彈幕`,shortLabel:`爆裂彈幕 [G]`,desc:`雙手環抱凝聚 7 枚高爆彈向前齊射引爆`,color:0xf97316,hexStr:`#f97316`,duration:0},reaper_scythe:{id:`reaper_scythe`,name:`死神鐮刀`,shortLabel:`死神鐮刀`,desc:`14 秒內武器化為巨鐮，每次揮擊射出旋轉穿透鐮刃`,color:0xef4444,hexStr:`#ef4444`,duration:14},singularity_orb:{id:`singularity_orb`,name:`奇點黑洞`,shortLabel:`奇點黑洞 [G]`,desc:`手搓黑洞拋出，3.8 秒內強吸壓扁敵群後坍縮引爆`,color:0xa855f7,hexStr:`#a855f7`,duration:0},orbital_rail_lance:{id:`orbital_rail_lance`,name:`軌道雷槍`,shortLabel:`軌道雷槍 [G]`,desc:`貫穿全場的高壓電磁光束，無視隔板並重度麻痺`,color:3718648,hexStr:`#38bdf8`,duration:0},zero_g_rupture:{id:`zero_g_rupture`,name:`反重力場`,shortLabel:`反重力場 [G]`,desc:`將 14m 內敵群吊起浮空後集體砸地破防`,color:3003583,hexStr:`#2dd4bf`,duration:0}},d=[`embrace_barrage`,`reaper_scythe`,`singularity_orb`,`orbital_rail_lance`,`zero_g_rupture`];function f(e){return[...[...c].sort((t,n)=>{let r=e[t.id]??0,i=e[n.id]??0;return r===i?Math.random()-.5:r-i+(Math.random()-.5)*.6}).slice(0,3),l]}var p=[{id:`small_courtyard`,sizeTier:`small`,name:`中庭實驗場`,subtitle:`38×54m · 穹頂 · 油桶`,width:38,depth:54},{id:`small_biolab`,sizeTier:`small`,name:`生物實驗室`,subtitle:`40×50m · 實驗桌 · 顯微鏡`,width:40,depth:50},{id:`med_cafeteria`,sizeTier:`medium`,name:`機構餐廳`,subtitle:`46×60m · 長餐桌 · 湯鍋`,width:46,depth:60},{id:`med_cryo_vault`,sizeTier:`medium`,name:`冷凍封存庫`,subtitle:`48×62m · 冷凍槽 · 鋼瓶`,width:48,depth:62},{id:`med_reactor_hall`,sizeTier:`medium`,name:`動力反應廳`,subtitle:`48×64m · 反應塔 · 電池桶`,width:48,depth:64},{id:`large_rotunda`,sizeTier:`large`,name:`圓形簡報大廳`,subtitle:`64×64m · 八角圓廳 · 柱陣`,width:64,depth:64},{id:`large_biodome`,sizeTier:`large`,name:`生態觀測穹頂`,subtitle:`66×68m · 生態穹頂 · 高柱`,width:66,depth:68},{id:`large_testing_silo`,sizeTier:`large`,name:`環形戰術實驗井`,subtitle:`64×68m · 環形深井 · 雙菁英`,width:64,depth:68}];function m(e){let t=Math.max(1,Math.min(15,e)),n=Math.floor((t-1)/5)+1,r=(t-1)%5+1;return{round:n,roomInRound:r,tier:n===1?`small`:n===2?`medium`:`large`,hpScale:[1,1.08,1.17,1.27,1.4,1.52,1.65,1.78,1.93,2.12,2.28,2.46,2.66,2.88,3.15][t-1]??3.15,isRoundClimax:r===5}}function h(e,t){let{tier:n}=m(e),r=p.filter(e=>e.sizeTier===n),i=r.filter(e=>!t.has(e.id)),a=i.length>0?i:r;return a[Math.floor(Math.random()*a.length)].id}function g(e){let t=(e^0x9e3779b9)>>>0;return()=>(t=t*1664525+0x3c6ef35f>>>0,t/4294967296)}var _={S_CURVE:`S型繞行通道`,REVERSE_S:`反S繞行通道`,LEFT_ARC:`西側迂迴線`,RIGHT_ARC:`東側迂迴線`,SPLIT_LOOP:`雙翼分岔路`},v=class{cols;rows;cellSize=2;halfW;halfD;blocked;protectedMask;startCell;goalCell;world;W;D;rng;placed=[];surfaces=[];routeStyle;constructor(e,t,n,r,i){this.world=e,this.W=t,this.D=n,this.rng=r,this.halfW=t*.5,this.halfD=n*.5,this.cols=Math.ceil(t/this.cellSize),this.rows=Math.ceil(n/this.cellSize),this.blocked=new Uint8Array(this.cols*this.rows),this.protectedMask=new Uint8Array(this.cols*this.rows);let a=[`S_CURVE`,`REVERSE_S`,`LEFT_ARC`,`RIGHT_ARC`,`SPLIT_LOOP`];this.routeStyle=a[Math.floor(r()*a.length)];for(let e=0;e<this.cols;e++)this.setBlocked(e,0),this.setBlocked(e,this.rows-1);for(let e=0;e<this.rows;e++)this.setBlocked(0,e),this.setBlocked(this.cols-1,e);if(i){let e=[[this.halfW-4.2,this.halfD-4.2,7.6,7.6],[this.halfW-9.8,this.halfD-2.6,5.2,4.4],[this.halfW-2.6,this.halfD-9.8,4.4,5.2]];for(let t of[-1,1])for(let n of[-1,1])for(let[r,i,a,o]of e)this.stampMask(this.blocked,t*r,n*i,a+.8,o+.8,1)}this.startCell=this.worldToCell(0,this.halfD-4.4),this.goalCell=this.worldToCell(0,-this.halfD+3.6),this.stampMask(this.protectedMask,0,this.halfD-4.4,7.6,7.2,1),this.stampMask(this.protectedMask,0,-this.halfD+4.2,8.6,7.6,1),this.carveProtectedSpine()}worldToCell(e,t){return[Math.max(1,Math.min(this.cols-2,Math.floor((e+this.halfW)/this.cellSize))),Math.max(1,Math.min(this.rows-2,Math.floor((t+this.halfD)/this.cellSize)))]}setBlocked(e,t){e>=0&&e<this.cols&&t>=0&&t<this.rows&&(this.blocked[t*this.cols+e]=1)}stampMask(e,t,n,r,i,a){let o=Math.max(0,Math.floor((t-r*.5+this.halfW)/this.cellSize)),s=Math.min(this.cols-1,Math.floor((t+r*.5+this.halfW)/this.cellSize)),c=Math.max(0,Math.floor((n-i*.5+this.halfD)/this.cellSize)),l=Math.min(this.rows-1,Math.floor((n+i*.5+this.halfD)/this.cellSize));for(let t=c;t<=l;t++)for(let n=o;n<=s;n++)e[t*this.cols+n]=a}carveProtectedSpine(){let e=this.halfD-5,t=-this.halfD+4.5,n=Math.min(this.halfW-6.8,this.W*.25);for(let r=0;r<=26;r++){let i=r/26,a=e+(t-e)*i,o=Math.sin(i*Math.PI);if(this.routeStyle===`SPLIT_LOOP`){let e=o*n;this.stampMask(this.protectedMask,-e,a,3.2,3.2,1),this.stampMask(this.protectedMask,e,a,3.2,3.2,1)}else{let e=0;e=this.routeStyle===`S_CURVE`?Math.sin(i*Math.PI*2)*n*.85:this.routeStyle===`REVERSE_S`?-Math.sin(i*Math.PI*2)*n*.85:this.routeStyle===`LEFT_ARC`?-o*n:o*n,this.stampMask(this.protectedMask,e,a,3.4,3.4,1)}}}overlapsProtected(e,t,n,r){let i=Math.max(0,Math.floor((e-n*.5+this.halfW)/this.cellSize)),a=Math.min(this.cols-1,Math.floor((e+n*.5+this.halfW)/this.cellSize)),o=Math.max(0,Math.floor((t-r*.5+this.halfD)/this.cellSize)),s=Math.min(this.rows-1,Math.floor((t+r*.5+this.halfD)/this.cellSize));for(let e=o;e<=s;e++)for(let t=i;t<=a;t++)if(this.protectedMask[e*this.cols+t]===1)return!0;return!1}isConnectivityValid(e){let t=this.cols*this.rows,n=this.startCell[1]*this.cols+this.startCell[0],r=this.goalCell[1]*this.cols+this.goalCell[0];if(e[n]||e[r])return!1;let i=0;for(let n=0;n<t;n++)e[n]===0&&i++;if(i===0)return!1;let a=new Uint8Array(t),o=new Int32Array(t),s=0,c=0;a[n]=1,o[c++]=n;let l=!1;for(;s<c;){let t=o[s++];t===r&&(l=!0);let n=t%this.cols,i=(t-n)/this.cols,u=[n>0?t-1:-1,n<this.cols-1?t+1:-1,i>0?t-this.cols:-1,i<this.rows-1?t+this.cols:-1];for(let t of u)t>=0&&!a[t]&&e[t]===0&&(a[t]=1,o[c++]=t)}return l?c>=i*.8:!1}tryPlaceBox(e,t,n,r,i,a,o,s=2.2,c=!1,l){let u=c?.65:2.2;if(n-i*.5<-this.halfW+u||n+i*.5>this.halfW-u||r-a*.5<-this.halfD+u||r+a*.5>this.halfD-u||this.overlapsProtected(n,r,i+.5,a+.5))return null;let d=Math.max(0,Math.floor((n-i*.5+this.halfW)/this.cellSize)),f=Math.min(this.cols-1,Math.floor((n+i*.5+this.halfW)/this.cellSize)),p=Math.max(0,Math.floor((r-a*.5+this.halfD)/this.cellSize)),m=Math.min(this.rows-1,Math.floor((r+a*.5+this.halfD)/this.cellSize));for(let e=p;e<=m;e++)for(let t=d;t<=f;t++)if(this.blocked[e*this.cols+t]===1)return null;for(let e of this.placed){let t=Math.abs(n-e.cx)-(i+e.w)*.5,o=Math.abs(r-e.cz)-(a+e.d)*.5;if(t<s&&o<s)return null}let h=new Uint8Array(this.blocked);if(this.stampMask(h,n,r,i+.4,a+.4,1),!this.isConnectivityValid(h))return null;this.blocked.set(h),this.world.addBoxCenter(e,t,n,r,i,a,o);let g={id:e,tag:t,cx:n,cz:r,w:i,d:a,h:o,surfaceKind:l};return this.placed.push(g),l&&this.surfaces.push(g),g}scatterItems(e,t,n,r,i,a,o,s=!0,c){let l=[],u=e*28;for(let d=0;d<u&&l.length<e;d++){let e=r[0]+this.rng()*(r[1]-r[0]),u=i[0]+this.rng()*(i[1]-i[0]);if(s&&this.rng()<.5){let t=e;e=u,u=t}let d=(this.rng()*2-1)*(this.halfW-3.6),f=(this.rng()*2-1)*(this.halfD-5.2),p=this.tryPlaceBox(`${t}-${l.length}`,n,Math.round(d*2)/2,Math.round(f*2)/2,Math.round(e*10)/10,Math.round(u*10)/10,a,o,!1,c);p&&l.push(p)}return l}placeWallHuggingRows(e,t,n,r,i,a,o){let s=[],c=this.D-14,l=c/Math.max(1,a);for(let u of[-1,1]){let d=u*(this.halfW-.55-n*.5);for(let u=0;u<a;u++){let a=(this.rng()-.5)*Math.min(2.2,l*.3),f=-c*.5+l*(u+.5)+a,p=this.tryPlaceBox(`${e}-${s.length}`,t,d,f,n,r,i,1.4,!0,o);p&&s.push(p)}}return s}};function y(e,t,n,r,i,a,o=!1){let s=-n/2,c=(t-i)*.5;if(e.addBoxCenter(`wall-north-l`,`wall`,-(i*.5+c*.5),s,c,1,r),e.addBoxCenter(`wall-north-r`,`wall`,i*.5+c*.5,s,c,1,r),e.addBoxCenter(`wall-south`,`wall`,0,n/2,t,1,r),e.addBoxCenter(`wall-west`,`wall`,-t/2,0,1,n,r),e.addBoxCenter(`wall-east`,`wall`,t/2,0,1,n,r),e.addBoxCenter(`main-door`,`door`,0,s,i,.8,a,!0),e.addBoxCenter(`alcove-left`,`wall`,-4.2,s-4,1,8,r),e.addBoxCenter(`alcove-right`,`wall`,4.2,s-4,1,8,r),e.addBoxCenter(`alcove-back`,`wall`,0,s-8,9.4,1,r),o){let i=t*.5,a=n*.5,o=[[i-4.2,a-4.2,7.6,7.6],[i-9.8,a-2.6,5.2,4.4],[i-2.6,a-9.8,4.4,5.2]],s=0;for(let t of[-1,1])for(let n of[-1,1])for(let[i,a,c,l]of o)e.addBoxCenter(`chamfer-wall-${s++}`,`wall`,t*i,n*a,c,l,r)}return s}function b(e,t,n,r,i,a){let o=r+.14,s=e=>Math.max(-i+2,Math.min(i-2,e)),c=e=>Math.max(-a+2.5,Math.min(a-2.5,e)),l=e.resolveCircle(s(t),c(n),0,o,0,0);if(!l.hitSolid)return{x:l.x,z:l.z};for(let r=1;r<=5;r++){let i=r*1.45;for(let r=0;r<10;r++){let a=r/10*Math.PI*2,l=s(t+Math.cos(a)*i),u=c(n+Math.sin(a)*i),d=e.resolveCircle(l,u,0,o,0,0);if(!d.hitSolid)return{x:d.x,z:d.z}}}return null}var x={barrel:[.85,.85,1.12],crate:[1.05,1.05,.85],microscope:[.56,.56,.68],jar:[.56,.56,.72],pot:[.68,.68,.56],cryocan:[.76,.76,1.16],battery:[.92,.92,.94]};function S(e,t,n,r,i,a,o){let s=o;if(n.length===0||r.length===0)return s;for(let c of n){if(s-o>=a)break;let n=c.d>=c.w,l=n?c.d:c.w,u=l>=6.5?[-.28,.24]:[-.22];for(let d of u){if(s-o>=a)break;if(i()>.82)continue;let u=r[Math.floor(i()*r.length)],[f,p,m]=x[u],h=c.cx+(n?(i()-.5)*.2:d*l),g=c.cz+(n?d*l:(i()-.5)*.2),_=u===`pot`||u===`jar`?`barrel`:`crate`;e.spawnProp(t,`${u}-${s++}`,_,h,g,f,p,m,s,c.h)}}return s}function C(e,t,n,r,i,a,o,s,c){let l=c,u=r*.5,d=i*.5,f=[],p=[...n.placed].sort(()=>o()-.5);for(let n of p){if(l-c>=s)break;let r=a[Math.floor(o()*a.length)],[i,p,m]=x[r],h=o()<.5?1:-1,g=o()<.5,_=n.cx+(g?h*(n.w*.5+i*.65+.2):(o()-.5)*n.w*.5),v=n.cz+(g?(o()-.5)*n.d*.5:h*(n.d*.5+p*.65+.2));if(v>d-7.5||v<-d+6.5||f.some(([e,t])=>Math.hypot(e-_,t-v)<2.2))continue;let y=b(t,_,v,Math.max(i,p)*.52,u,d);if(!y)continue;let S=r===`barrel`||r===`cryocan`?`barrel`:`crate`;e.spawnProp(t,`${r}-${l++}`,S,y.x,y.z,i,p,m,l,0),f.push([y.x,y.z])}return l}function w(e,t,n,r,i,a,s){let c=t*.5,l=n*.5,u=[],d=[],f=m(a),p=Math.floor(Math.max(0,a-1)/3),h=r.harvesters+ +(p>=2),g=r.stalkers+Math.min(3,p),_=r.crushers+ +(p>=1),v=r.shields+ +(a>=8),y=r.elites+(f.isRoundClimax&&r.elites<2?1:0),x=(t,n,r)=>{for(let i=0;i<36;i++){let i=b(e,(s()*2-1)*(c-3.6),t+s()*(n-t),r,c,l);if(i&&!d.some(([e,t])=>Math.hypot(e-i.x,t-i.z)<3.4))return d.push([i.x,i.z]),i}return b(e,0,(t+n)*.5,r,c,l)},S=0;for(let e=0;e<v;e++){let e=x(-l*.25,l*.4,.56);if(!e)continue;let t=new o(`riot-${S++}`,`grunt`,e.x,e.z,Math.PI,0,`shield`,`baton`,i,a);t.autoRespawn=!1,u.push(t)}for(let e=0;e<g;e++){let e=x(-l*.55,l*.35,.48);if(!e)continue;let t=Math.PI+(s()-.5)*1.6,n=new o(`stalker-${S++}`,`grunt`,e.x,e.z,t,0,`standard`,`claws`,i,a);n.autoRespawn=!1,u.push(n)}for(let e=0;e<_;e++){let e=x(-l*.65,l*.25,.58);if(!e)continue;let t=Math.PI+(s()-.5)*1.2,n=new o(`crusher-${S++}`,`grunt`,e.x,e.z,t,0,`standard`,`lance`,i,a);n.autoRespawn=!1,u.push(n)}for(let e=0;e<h;e++){let e=x(-l*.6,l*.44,.52);if(!e)continue;let t=Math.PI+(s()-.5)*1.4,n=new o(`harv-${S++}`,`grunt`,e.x,e.z,t,0,`standard`,`saw`,i,a);n.autoRespawn=!1,u.push(n)}for(let e=0;e<y;e++){let e=x(-l+5.8,-l*.16,.72);if(!e)continue;let t=new o(`elite-${S++}`,`elite`,e.x,e.z,Math.PI,0,`standard`,`mutant_blades`,i,a);t.autoRespawn=!1,u.push(t)}return u}function T(e,t,n,r=1,i=Date.now()){t.clear(),n.clear(t);let a=g(i),o=m(r).hpScale,s=p.find(t=>t.id===e)??p[0],c=s.width,l=s.depth,u=5.4,f=4.8,h=l*.5-4.4,x=e===`large_rotunda`||e===`large_biodome`||e===`large_testing_silo`,T=8.5;e===`small_biolab`?T=6.8:e===`med_cafeteria`?T=7.4:e===`med_cryo_vault`?T=8:e===`med_reactor_hall`?T=9:e===`large_rotunda`?T=9.5:e===`large_biodome`?T=10:e===`large_testing_silo`&&(T=10.5);let E=y(t,c,l,T,u,f,x),D=new v(t,c,l,a,x),O=[],k=0,A=[],j={harvesters:2,stalkers:1,crushers:1,shields:1,elites:1},M,N;if(e===`small_courtyard`)D.placeWallHuggingRows(`shelf`,`shelf`,1.5,4.8,2.8,3),D.scatterItems(4,`innerwall`,`wall`,[4.2,6.4],[.9,1],4.6,2.5,!0),D.scatterItems(8,`pillar`,`pillar`,[1.7,2],[1.7,2],T,2.5,!1),D.scatterItems(6,`table`,`table`,[2.8,4.2],[1.3,1.6],.95,2,!0,`table`),D.scatterItems(5,`barricade`,`barricade`,[2.8,4],[.85,.95],1.15,2,!0),D.scatterItems(3,`bench`,`bench`,[2.6,3.6],[.9,1],.55,1.8,!0),k=C(n,t,D,c,l,[`barrel`,`crate`,`battery`],a,11,k),A=[{id:`vent-nw`,x:-c*.5+1,y:T-1.1,z:-l*.25,inwardX:1,inwardZ:.2,flashTimer:0},{id:`vent-ne`,x:c*.5-1,y:T-1.1,z:-l*.25,inwardX:-1,inwardZ:.2,flashTimer:0},{id:`vent-sw`,x:-c*.5+1,y:T-1.1,z:l*.14,inwardX:1,inwardZ:-.2,flashTimer:0},{id:`vent-se`,x:c*.5-1,y:T-1.1,z:l*.14,inwardX:-1,inwardZ:-.2,flashTimer:0}],j={harvesters:2,stalkers:1,crushers:1,shields:1,elites:1},M={bgHex:8562372,fogHex:8562372,fogDensity:.0082,hemiSky:0xd9ecff,hemiGround:3881010,hemiIntensity:.92,sunColor:0xfff1d6,sunIntensity:1.18,sunPos:[22,38,16]},N={id:e,sizeTier:`small`,floorStyle:`courtyard_grid`,wallColorA:`#6b7280`,wallColorB:`#535966`,ceilingColor:1975600,lightStripColor:9684477,hasGlassDome:!0,isCircularHall:!1,posters:O,pointLights:[]};else if(e===`small_biolab`)D.placeWallHuggingRows(`bookshelf`,`shelf`,1.35,5.2,3.1,4),D.scatterItems(4,`innerwall`,`wall`,[4.2,6.2],[.9,1],4.4,2.5,!0),D.scatterItems(6,`pillar`,`pillar`,[1.5,1.7],[1.5,1.7],T,2.4,!1),D.scatterItems(5,`glassbox`,`barricade`,[2.4,3.6],[2,2.6],2.45,2.2,!0),D.scatterItems(9,`labtable`,`table`,[3.8,5.2],[1.45,1.65],.96,2,!0,`labtable`),k=S(n,t,D.surfaces,[`microscope`,`microscope`,`jar`],a,10,k),k=C(n,t,D,c,l,[`crate`],a,4,k),O.push({x:-12,y:3.4,z:-l/2+.56,rotY:0,width:3.4,height:1.9,title:`生物樣本室 B-02`,accent:`#38bdf8`,kind:`anatomy`},{x:12,y:3.4,z:-l/2+.56,rotY:0,width:3.4,height:1.9,title:`細胞異變紀錄`,accent:`#4ade80`,kind:`chart`}),A=[{id:`vent-nw`,x:-c*.5+1,y:T-1,z:-l*.22,inwardX:1,inwardZ:.15,flashTimer:0},{id:`vent-ne`,x:c*.5-1,y:T-1,z:-l*.22,inwardX:-1,inwardZ:.15,flashTimer:0},{id:`vent-sw`,x:-c*.5+1,y:T-1,z:l*.22,inwardX:1,inwardZ:-.2,flashTimer:0},{id:`vent-se`,x:c*.5-1,y:T-1,z:l*.22,inwardX:-1,inwardZ:-.2,flashTimer:0}],j={harvesters:2,stalkers:1,crushers:1,shields:1,elites:1},M={bgHex:1581614,fogHex:1713459,fogDensity:.0105,hemiSky:0xdbeafe,hemiGround:2897474,hemiIntensity:1.08,sunColor:0xe0f2fe,sunIntensity:.88,sunPos:[6,18,4]},N={id:e,sizeTier:`small`,floorStyle:`lab_clean`,wallColorA:`#cbd5e1`,wallColorB:`#94a3b8`,ceilingColor:2502976,lightStripColor:8246268,hasGlassDome:!1,isCircularHall:!1,posters:O,pointLights:[{x:-8,y:5.6,z:-6,color:0xbae6fd,intensity:1.9,distance:28},{x:8,y:5.6,z:6,color:0xbae6fd,intensity:1.9,distance:28}]};else if(e===`med_cafeteria`)D.placeWallHuggingRows(`kitchencounter`,`barricade`,2.2,8.6,1.12,3,`kitchencounter`),D.scatterItems(4,`innerwall`,`wall`,[4.8,7.2],[.9,1],4.5,2.6,!0),D.scatterItems(8,`pillar`,`pillar`,[1.6,1.8],[1.6,1.8],T,2.5,!1),D.scatterItems(10,`cafetable`,`table`,[2.6,2.7],[6.4,7.8],.92,2.1,!0,`cafetable`),k=S(n,t,D.surfaces,[`pot`],a,11,k),k=C(n,t,D,c,l,[`crate`],a,5,k),O.push({x:-13,y:3.8,z:-l/2+.56,rotY:0,width:3.8,height:1.9,title:`C區 配給餐廳公告`,accent:`#f59e0b`,kind:`chart`},{x:13,y:3.8,z:-l/2+.56,rotY:0,width:3.8,height:1.9,title:`異常收容緊急守則`,accent:`#ef4444`,kind:`warning`}),A=[{id:`vent-nw`,x:-c*.5+1,y:T-1,z:-l*.3,inwardX:1,inwardZ:.2,flashTimer:0},{id:`vent-ne`,x:c*.5-1,y:T-1,z:-l*.3,inwardX:-1,inwardZ:.2,flashTimer:0},{id:`vent-sw`,x:-c*.5+1,y:T-1,z:l*.2,inwardX:1,inwardZ:-.2,flashTimer:0},{id:`vent-se`,x:c*.5-1,y:T-1,z:l*.2,inwardX:-1,inwardZ:-.2,flashTimer:0}],j={harvesters:2,stalkers:2,crushers:2,shields:2,elites:1},M={bgHex:2498588,fogHex:2498588,fogDensity:.0088,hemiSky:0xffeacc,hemiGround:4535592,hemiIntensity:1.08,sunColor:0xffedd5,sunIntensity:.92,sunPos:[10,20,6]},N={id:e,sizeTier:`medium`,floorStyle:`cafeteria_check`,wallColorA:`#d6ccb8`,wallColorB:`#a89b84`,ceilingColor:2893088,lightStripColor:0xfde68a,hasGlassDome:!1,isCircularHall:!1,posters:O,pointLights:[{x:0,y:6.2,z:12,color:0xffd29d,intensity:1.9,distance:34},{x:0,y:6.2,z:-12,color:0xffd29d,intensity:1.9,distance:34}]};else if(e===`med_cryo_vault`)D.placeWallHuggingRows(`shelf`,`shelf`,1.6,5.5,3,3),D.scatterItems(7,`innerwall`,`wall`,[5.2,8.2],[1,1.1],T,2.7,!0),D.scatterItems(11,`cryopod`,`pillar`,[2.1,2.3],[2.1,2.3],5.2,2.4,!1),D.scatterItems(6,`barricade`,`barricade`,[3.2,4.8],[.9,1],1.15,2,!0),k=C(n,t,D,c,l,[`cryocan`,`cryocan`,`crate`],a,12,k),O.push({x:-14,y:3.8,z:-l/2+.56,rotY:0,width:3.8,height:1.9,title:`低溫封存庫 -196°C`,accent:`#38bdf8`,kind:`warning`},{x:14,y:3.8,z:-l/2+.56,rotY:0,width:3.8,height:1.9,title:`休眠艙管線配置`,accent:`#7dd3fc`,kind:`blueprint`}),A=[{id:`vent-nw`,x:-c*.5+1,y:T-1,z:-l*.3,inwardX:1,inwardZ:.2,flashTimer:0},{id:`vent-ne`,x:c*.5-1,y:T-1,z:-l*.3,inwardX:-1,inwardZ:.2,flashTimer:0},{id:`vent-sw`,x:-c*.5+1,y:T-1,z:l*.22,inwardX:1,inwardZ:-.2,flashTimer:0},{id:`vent-se`,x:c*.5-1,y:T-1,z:l*.22,inwardX:-1,inwardZ:-.2,flashTimer:0}],j={harvesters:2,stalkers:2,crushers:2,shields:2,elites:1},M={bgHex:858922,fogHex:991798,fogDensity:.011,hemiSky:8246268,hemiGround:1976635,hemiIntensity:.98,sunColor:0xbae6fd,sunIntensity:.88,sunPos:[0,22,0]},N={id:e,sizeTier:`medium`,floorStyle:`cryo_metal`,wallColorA:`#475569`,wallColorB:`#334155`,ceilingColor:1120808,lightStripColor:3718648,hasGlassDome:!1,isCircularHall:!1,posters:O,pointLights:[{x:0,y:6.5,z:-12,color:3718648,intensity:2.3,distance:36},{x:0,y:6.5,z:12,color:8246268,intensity:2,distance:36}]};else if(e===`med_reactor_hall`)D.scatterItems(3,`reactor`,`pillar`,[3.6,4.4],[3.6,4.4],T,3,!1),D.scatterItems(6,`innerwall`,`wall`,[5,7.6],[1,1.1],5.2,2.6,!0),D.scatterItems(8,`pillar`,`pillar`,[1.8,2.2],[1.8,2.2],T,2.5,!1),D.scatterItems(7,`barricade`,`barricade`,[3.2,4.8],[.95,1.05],1.2,2.1,!0),D.scatterItems(4,`table`,`table`,[3,4.2],[1.4,1.6],.95,2,!0,`table`),k=C(n,t,D,c,l,[`battery`,`battery`,`barrel`],a,12,k),O.push({x:-13.5,y:4.2,z:-l/2+.56,rotY:0,width:4,height:2,title:`高壓動力室 // 禁止靠近`,accent:`#f97316`,kind:`warning`},{x:13.5,y:4.2,z:-l/2+.56,rotY:0,width:4,height:2,title:`冷卻管路圖`,accent:`#facc15`,kind:`blueprint`}),A=[{id:`vent-nw`,x:-c*.5+1,y:T-1.2,z:-l*.3,inwardX:1,inwardZ:.2,flashTimer:0},{id:`vent-ne`,x:c*.5-1,y:T-1.2,z:-l*.3,inwardX:-1,inwardZ:.2,flashTimer:0},{id:`vent-sw`,x:-c*.5+1,y:T-1.2,z:l*.24,inwardX:1,inwardZ:-.2,flashTimer:0},{id:`vent-se`,x:c*.5-1,y:T-1.2,z:l*.24,inwardX:-1,inwardZ:-.2,flashTimer:0}],j={harvesters:2,stalkers:2,crushers:2,shields:2,elites:1},M={bgHex:1840660,fogHex:2103317,fogDensity:.0095,hemiSky:0xfed7aa,hemiGround:2696484,hemiIntensity:.95,sunColor:0xfb923c,sunIntensity:.94,sunPos:[14,24,8]},N={id:e,sizeTier:`medium`,floorStyle:`reactor_plate`,wallColorA:`#52525b`,wallColorB:`#3f3f46`,ceilingColor:1579035,lightStripColor:0xf97316,hasGlassDome:!1,isCircularHall:!1,posters:O,pointLights:[{x:0,y:5.5,z:-2,color:0xf97316,intensity:2.6,distance:34},{x:0,y:6.5,z:16,color:0xfdba74,intensity:1.6,distance:28}]};else if(e===`large_rotunda`){let r=[[`設施總體配置圖`,`#38bdf8`,`blueprint`],[`變異體解剖報告`,`#ef4444`,`anatomy`],[`季度實驗數據統計`,`#facc15`,`chart`],[`收容失效撤離指引`,`#f97316`,`warning`],[`四臂變體組織切片`,`#4ade80`,`anatomy`],[`各區閘門連通藍圖`,`#7dd3fc`,`blueprint`]];D.scatterItems(11,`innerwall`,`wall`,[6.2,9.4],[1,1.1],5.2,2.8,!0).forEach((e,t)=>{let[n,i,a]=r[t%r.length];e.w>e.d?O.push({x:e.cx,y:2.85,z:e.cz+e.d*.5+.04,rotY:0,width:Math.min(4.8,e.w-1.4),height:2.2,title:n,accent:i,kind:a},{x:e.cx,y:2.85,z:e.cz-e.d*.5-.04,rotY:Math.PI,width:Math.min(4.8,e.w-1.4),height:2.2,title:n,accent:i,kind:a}):O.push({x:e.cx+e.w*.5+.04,y:2.85,z:e.cz,rotY:Math.PI*.5,width:Math.min(4.8,e.d-1.4),height:2.2,title:n,accent:i,kind:a},{x:e.cx-e.w*.5-.04,y:2.85,z:e.cz,rotY:-Math.PI*.5,width:Math.min(4.8,e.d-1.4),height:2.2,title:n,accent:i,kind:a})}),D.scatterItems(12,`pillar`,`pillar`,[1.9,2.2],[1.9,2.2],T,2.6,!1),D.scatterItems(9,`labtable`,`table`,[3.6,4.8],[1.45,1.6],.96,2.2,!0,`labtable`),D.scatterItems(6,`glassbox`,`barricade`,[2.5,3.2],[2.2,2.8],2.5,2.3,!0),D.scatterItems(6,`barricade`,`barricade`,[3.2,4.4],[.9,1],1.15,2.1,!0),O.push({x:-13.5,y:4.5,z:-l/2+.56,rotY:0,width:5.2,height:2.4,title:`研究總署簡報 // 01`,accent:`#38bdf8`,kind:`chart`},{x:13.5,y:4.5,z:-l/2+.56,rotY:0,width:5.2,height:2.4,title:`變異演化分支圖`,accent:`#4ade80`,kind:`anatomy`},{x:-c/2+.56,y:4.5,z:-4,rotY:Math.PI*.5,width:5.4,height:2.4,title:`全區樓層結構圖`,accent:`#facc15`,kind:`blueprint`},{x:c/2-.56,y:4.5,z:-4,rotY:-Math.PI*.5,width:5.4,height:2.4,title:`緊急封鎖程序`,accent:`#ef4444`,kind:`warning`}),k=S(n,t,D.surfaces,[`microscope`,`jar`],a,9,k),k=C(n,t,D,c,l,[`crate`,`barrel`,`battery`],a,8,k),A=[{id:`vent-nw`,x:-24.5,y:8.2,z:-16,inwardX:.85,inwardZ:.45,flashTimer:0},{id:`vent-ne`,x:24.5,y:8.2,z:-16,inwardX:-.85,inwardZ:.45,flashTimer:0},{id:`vent-sw`,x:-24.5,y:8.2,z:16,inwardX:.85,inwardZ:-.45,flashTimer:0},{id:`vent-se`,x:24.5,y:8.2,z:16,inwardX:-.85,inwardZ:-.45,flashTimer:0}],j={harvesters:3,stalkers:3,crushers:2,shields:2,elites:2},M={bgHex:1646635,fogHex:1844272,fogDensity:.0082,hemiSky:0xe2e8f0,hemiGround:3359061,hemiIntensity:1.08,sunColor:0xfef3c7,sunIntensity:.96,sunPos:[10,28,10]},N={id:e,sizeTier:`large`,floorStyle:`rotunda_radial`,wallColorA:`#94a3b8`,wallColorB:`#64748b`,ceilingColor:1976635,lightStripColor:0xfde047,hasGlassDome:!1,isCircularHall:!0,posters:O,pointLights:[{x:0,y:8,z:0,color:0xfef08a,intensity:2.3,distance:46},{x:-18,y:6.5,z:0,color:9684477,intensity:1.7,distance:34},{x:18,y:6.5,z:0,color:9684477,intensity:1.7,distance:34}]}}else e===`large_biodome`?(D.scatterItems(10,`pillar`,`pillar`,[2,2.3],[2,2.3],T,2.8,!1),D.scatterItems(6,`innerwall`,`wall`,[5.8,8.6],[1,1.1],5,2.8,!0),D.scatterItems(10,`planter`,`barricade`,[2.6,3],[7.2,10.5],1.35,2.4,!0),D.scatterItems(8,`glassbox`,`barricade`,[2.8,3.4],[2.8,3.4],2.75,2.4,!1),D.scatterItems(6,`labtable`,`table`,[3.6,4.6],[1.5,1.6],.96,2.2,!0,`labtable`),k=S(n,t,D.surfaces,[`jar`,`microscope`],a,8,k),k=C(n,t,D,c,l,[`crate`,`barrel`],a,8,k),O.push({x:-14,y:4.4,z:-l/2+.56,rotY:0,width:4.8,height:2.2,title:`溫室生態穹頂 // G區`,accent:`#4ade80`,kind:`anatomy`},{x:14,y:4.4,z:-l/2+.56,rotY:0,width:4.8,height:2.2,title:`孢子濃度監測`,accent:`#22d3ee`,kind:`chart`}),A=[{id:`vent-nw`,x:-26,y:8.6,z:-18,inwardX:.9,inwardZ:.35,flashTimer:0},{id:`vent-ne`,x:26,y:8.6,z:-18,inwardX:-.9,inwardZ:.35,flashTimer:0},{id:`vent-sw`,x:-26,y:8.6,z:18,inwardX:.9,inwardZ:-.35,flashTimer:0},{id:`vent-se`,x:26,y:8.6,z:18,inwardX:-.9,inwardZ:-.35,flashTimer:0}],j={harvesters:3,stalkers:3,crushers:2,shields:2,elites:2},M={bgHex:7778470,fogHex:7778470,fogDensity:.0068,hemiSky:0xd1fae5,hemiGround:3096114,hemiIntensity:1,sunColor:0xfef9c3,sunIntensity:1.2,sunPos:[25,42,18]},N={id:e,sizeTier:`large`,floorStyle:`botanical_stone`,wallColorA:`#64748b`,wallColorB:`#475569`,ceilingColor:1976635,lightStripColor:4906624,hasGlassDome:!0,isCircularHall:!0,posters:O,pointLights:[]}):(D.scatterItems(3,`reactor`,`pillar`,[3.8,4.4],[3.8,4.4],T,3.2,!1),D.scatterItems(11,`innerwall`,`wall`,[5.8,8.8],[1,1.15],5.6,2.7,!0),D.scatterItems(10,`pillar`,`pillar`,[2,2.2],[2,2.2],T,2.6,!1),D.scatterItems(10,`barricade`,`barricade`,[3.6,5.2],[.95,1.05],1.2,2.2,!0),D.scatterItems(4,`cryopod`,`pillar`,[2.1,2.2],[2.1,2.2],5.2,2.5,!1),k=C(n,t,D,c,l,[`barrel`,`battery`,`cryocan`,`crate`],a,15,k),O.push({x:-14,y:4.8,z:-l/2+.56,rotY:0,width:5,height:2.3,title:`實戰測試井 // 封閉區域`,accent:`#ef4444`,kind:`warning`},{x:14,y:4.8,z:-l/2+.56,rotY:0,width:5,height:2.3,title:`高危個體圍捕紀錄`,accent:`#f59e0b`,kind:`blueprint`}),A=[{id:`vent-nw`,x:-24.5,y:9,z:-18,inwardX:.85,inwardZ:.4,flashTimer:0},{id:`vent-ne`,x:24.5,y:9,z:-18,inwardX:-.85,inwardZ:.4,flashTimer:0},{id:`vent-sw`,x:-24.5,y:9,z:18,inwardX:.85,inwardZ:-.4,flashTimer:0},{id:`vent-se`,x:24.5,y:9,z:18,inwardX:-.85,inwardZ:-.4,flashTimer:0}],j={harvesters:3,stalkers:3,crushers:2,shields:2,elites:2},M={bgHex:1448224,fogHex:1580068,fogDensity:.0082,hemiSky:0xcbd5e1,hemiGround:2042167,hemiIntensity:.96,sunColor:0xfef08a,sunIntensity:.9,sunPos:[0,32,0]},N={id:e,sizeTier:`large`,floorStyle:`silo_concrete`,wallColorA:`#4b5563`,wallColorB:`#374151`,ceilingColor:1120295,lightStripColor:0xef4444,hasGlassDome:!1,isCircularHall:!0,posters:O,pointLights:[{x:0,y:8.5,z:0,color:0xfca5a5,intensity:2.1,distance:46},{x:0,y:7.5,z:-18,color:0xfde68a,intensity:1.9,distance:36}]});let ee=w(t,c,l,j,o,r,a),te=[],ne=D.placed.filter(e=>(e.tag===`pillar`||e.id.startsWith(`innerwall-`))&&e.h>=4).sort(()=>a()-.5),P=[...d].sort(()=>a()-.5);for(let e=0;e<Math.min(2,ne.length);e++){let t=ne[e],n=e%2==0?1:-1,i=t.cx+(t.w<=t.d?n*(t.w*.5+1.15):0),a=t.cz+(t.d<t.w?n*(t.d*.5+1.15):0);te.push({id:`fcard-${r}-${e}`,cardId:P[e%P.length],x:Math.max(-c*.5+2.2,Math.min(c*.5-2.2,i)),y:3.45+e%2*.35,z:Math.max(-l*.5+3.2,Math.min(l*.5-5.5,a)),collected:!1})}for(;te.length<2;){let e=te.length,t=e===0?-1:1;te.push({id:`fcard-${r}-${e}`,cardId:P[e%P.length],x:t*(c*.5-1.85),y:3.55,z:e===0?-l*.12:l*.1,collected:!1})}let re=[],ie=s.sizeTier===`large`?6:s.sizeTier===`medium`?5:4,ae=[`sprawled`,`slumped`,`face_down`];for(let e=0;e<ie*6&&re.length<ie;e++){let e=b(t,(a()*2-1)*(c*.5-3.8),-l*.5+5.5+a()*(l-13.5),.95,c*.5,l*.5);e&&(re.some(t=>Math.hypot(t.x-e.x,t.z-e.z)<5.5)||re.push({id:`researcher-${r}-${re.length}`,x:e.x,z:e.z,yaw:a()*Math.PI*2,pose:ae[re.length%ae.length]}))}N.corpses=re;let oe=0;for(let e of ee){if(e.archetype!==`grunt`||oe>=Math.min(2,re.length))continue;let n=re[oe],r=a()*Math.PI*2,i=b(t,n.x+Math.cos(r)*1.05,n.z+Math.sin(r)*1.05,e.radius+.1,c*.5,l*.5);i&&(e.x=i.x,e.z=i.z,e.facingYaw=Math.atan2(-(n.x-i.x),-(n.z-i.z)),e.assignCorpseFeeding(n.x,n.z),oe++)}return{id:e,name:s.name,sizeTier:s.sizeTier,width:c,depth:l,wallHeight:T,doorWidth:u,doorHeight:f,doorZ:E,playerSpawnX:0,playerSpawnZ:h,variantIndex:Math.floor(a()*1e3),variantLabel:_[D.routeStyle],vents:A,enemies:ee,fieldCardSpawns:te,corpses:re,lighting:M,visualMeta:N}}var E=[{id:`bolt_amp`,branch:`bolts`,name:`遺物增幅`,tier:1,col:1,parentId:null,maxLevel:3,baseCost:35,stepCost:30,shortTag:`核心威力`,descByLevel:[`基礎形態`,`傷害 +35% · 彈速 +12%`,`傷害 +75% · 彈速 +24%`,`傷害 +120% · 高速連發`]},{id:`bolt_swarm`,branch:`bolts`,name:`群影擴容`,tier:2,col:0,parentId:`bolt_amp`,maxLevel:2,baseCost:45,stepCost:45,shortTag:`5→8→10發`,descByLevel:[`上限 5 枚`,`上限 8 枚 · 冷卻 -20%`,`上限 10 枚 · 冷卻 -38%`]},{id:`bolt_venom`,branch:`bolts`,name:`劇毒侵蝕`,tier:2,col:1,parentId:`bolt_amp`,maxLevel:2,baseCost:45,stepCost:45,shortTag:`疊毒擴散`,descByLevel:[`未啟用`,`疊毒 5 層 · 7/s`,`疊毒 13/s · 死亡擴散`]},{id:`bolt_frost`,branch:`bolts`,name:`凝滯緩速`,tier:2,col:2,parentId:`bolt_amp`,maxLevel:2,baseCost:40,stepCost:40,shortTag:`冰霧減速`,descByLevel:[`未啟用`,`緩速 35% · 3.5s`,`緩速 55% · 4.8s`]},{id:`bolt_gemini`,branch:`bolts`,name:`雙子星芒`,tier:3,col:1,parentId:`bolt_amp`,maxLevel:2,baseCost:70,stepCost:65,shortTag:`四芒星破甲`,descByLevel:[`未啟用`,`破盾穿透 · 傷害 +45%`,`全雙星 · 撞錘雙分裂`]},{id:`volt_battery`,branch:`lightning`,name:`高壓電容`,tier:1,col:1,parentId:null,maxLevel:3,baseCost:35,stepCost:30,shortTag:`能量條擴容`,descByLevel:[`上限 100 · 回充 24/s`,`上限 120 · 回充 +25%`,`上限 140 · 回充 +55%`,`上限 165 · 回充 +90%`]},{id:`volt_chain`,branch:`lightning`,name:`連鎖躍弧`,tier:2,col:0,parentId:`volt_battery`,maxLevel:2,baseCost:45,stepCost:45,shortTag:`點按多跳`,descByLevel:[`2 目標跳電`,`4 目標 · 傷害 +45%`,`6 目標 · 傷害 +95%`]},{id:`volt_lock`,branch:`lightning`,name:`脈衝硬控`,tier:2,col:1,parentId:`volt_battery`,maxLevel:2,baseCost:50,stepCost:45,shortTag:`長按Q鎖定`,descByLevel:[`單體硬控 · 38/s`,`雙目標硬控 · 30/s`,`三目標 · 23/s · 傷 +65%`]},{id:`volt_overload`,branch:`lightning`,name:`磁暴雷域`,tier:2,col:2,parentId:`volt_battery`,maxLevel:2,baseCost:55,stepCost:50,shortTag:`易傷與導爆`,descByLevel:[`基礎導電`,`感電易傷 +25% · 4s`,`易傷 6s · 導爆 20m ×2`]}];function D(){return{bolt_amp:0,bolt_swarm:0,bolt_venom:0,bolt_frost:0,bolt_gemini:0,volt_battery:0,volt_chain:0,volt_lock:0,volt_overload:0}}function O(e,t){return!e.parentId||t[e.parentId]>0}function k(e,t){return e.baseCost+t*e.stepCost}function A(e,t=0){let n=1+t*.2,r=e.bolt_amp,i=e.bolt_swarm,a=e.bolt_venom,o=e.bolt_frost,s=e.bolt_gemini,c=e.volt_battery,l=e.volt_chain,u=e.volt_lock,d=e.volt_overload,f=r===0?1:r===1?1.35:r===2?1.75:2.2,p=i===0?5:i===1?8:10,m=c+l+u+d,h=m>=5?2:+(m>=2);return{boltMaxSlots:p,boltDamageMult:f*n,boltSpeedMult:1+r*.12,boltFireCooldown:r>=3?.085:r>=2?.105:.135,boltReloadCooldown:i===2?.8:i===1?1.05:1.3,poisonDpsPerStack:a===0?0:a===1?7:13,poisonDuration:a===2?6:4.8,poisonSpreadOnDeath:a>=2,slowFactor:o===0?0:o===1?.35:.55,slowDuration:o===2?4.8:3.5,geminiStarTier:s,voltMaxEnergy:100+c*22,voltRegenPerSec:24*(1+c*.28),voltTapCost:26,voltTapDamage:Math.round((10+l*5.5)*n),voltTapMaxTargets:2+l*2,voltTapChainRadius:7.5+l*2.2,voltTapStun:.9+l*.35,voltBeamDrainPerSec:u===2?23:u===1?30:38,voltBeamDps:Math.round((14+u*5.5)*n),voltBeamExtraTargets:u,voltShockVulnDuration:d===2?6:d===1?4:0,voltConductorRadius:d>=2?20.5:15.5,voltConductorBonusDmg:Math.round((20+d*14)*n),voltVisualTier:h}}var j=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.414],[-1,1,1.414],[1,-1,1.414],[-1,-1,1.414]],M=class{cellSize;cols=0;rows=0;minX=0;minZ=0;blocked=new Uint8Array;worldRef=null;gScore=new Float32Array;fScore=new Float32Array;cameFrom=new Int32Array;state=new Uint8Array;constructor(e=1.25){this.cellSize=e}rebuild(e,t,n,r=.56){this.worldRef=e,this.minX=-t*.5,this.minZ=-n*.5,this.cols=Math.ceil(t/this.cellSize),this.rows=Math.ceil(n/this.cellSize);let i=this.cols*this.rows;this.blocked.length===i?this.blocked.fill(0):(this.blocked=new Uint8Array(i),this.gScore=new Float32Array(i),this.fScore=new Float32Array(i),this.cameFrom=new Int32Array(i),this.state=new Uint8Array(i));let a=e.getColliders();for(let e=0;e<this.rows;e++){let t=this.minZ+(e+.5)*this.cellSize;for(let n=0;n<this.cols;n++){let i=this.minX+(n+.5)*this.cellSize,o=!1;for(let e of a)if(!(!e.solid||e.height<.35)&&i>=e.minX-r&&i<=e.maxX+r&&t>=e.minZ-r&&t<=e.maxZ+r){o=!0;break}this.blocked[e*this.cols+n]=+!!o}}}snapToWalkable(e,t){let n=this.toCol(e),r=this.toRow(t),i=this.findNearestWalkableIndex(n,r);return i===-1?{x:e,z:t}:this.indexToWorld(i)}hasClearLine(e,t,n,r,i=.45){if(!this.worldRef)return!0;let a=n-e,o=r-t,s=Math.hypot(a,o);if(s<.2)return!0;let c=Math.max(2,Math.ceil(s/.35)),l=this.worldRef.getColliders();for(let n=1;n<c;n++){let r=n/c,s=e+a*r,u=t+o*r;for(let e of l)if(!(!e.solid||e.height<=i)&&s>=e.minX-.14&&s<=e.maxX+.14&&u>=e.minZ-.14&&u<=e.maxZ+.14)return!1}return!0}findPath(e,t,n,r){if(this.cols===0||this.rows===0||this.hasClearLine(e,t,n,r,.35))return[{x:n,z:r}];let i=this.findNearestWalkableIndex(this.toCol(e),this.toRow(t)),a=this.findNearestWalkableIndex(this.toCol(n),this.toRow(r));if(i===-1||a===-1)return[{x:n,z:r}];if(i===a)return[this.indexToWorld(a)];this.state.fill(0),this.gScore.fill(1/0),this.cameFrom.fill(-1);let o=a%this.cols,s=(a-o)/this.cols;this.gScore[i]=0,this.fScore[i]=this.heuristic(i%this.cols,Math.floor(i/this.cols),o,s),this.state[i]=1;let c=[i],l=0;for(;c.length>0&&l++<650;){let e=0,t=c[0],n=this.fScore[t];for(let r=1;r<c.length;r++){let i=c[r],a=this.fScore[i];a<n&&(n=a,t=i,e=r)}if(t===a)return this.reconstructPath(a,i);c[e]=c[c.length-1],c.pop(),this.state[t]=2;let r=t%this.cols,l=(t-r)/this.cols,u=this.gScore[t];for(let[e,n,i]of j){let a=r+e,d=l+n;if(a<0||a>=this.cols||d<0||d>=this.rows)continue;let f=d*this.cols+a;if(this.blocked[f]===1||this.state[f]===2||e!==0&&n!==0&&(this.blocked[l*this.cols+a]===1||this.blocked[d*this.cols+r]===1))continue;let p=u+i;p<this.gScore[f]&&(this.cameFrom[f]=t,this.gScore[f]=p,this.fScore[f]=p+this.heuristic(a,d,o,s),this.state[f]!==1&&(this.state[f]=1,c.push(f)))}}return[this.indexToWorld(a)]}reconstructPath(e,t){let n=[],r=e;for(;r!==-1&&r!==t;)n.push(this.indexToWorld(r)),r=this.cameFrom[r];if(n.reverse(),n.length<=2)return n;let i=[],a=this.indexToWorld(t).x,o=this.indexToWorld(t).z,s=0;for(;s<n.length;){let e=s;for(let t=n.length-1;t>s;t--)if(this.hasClearLine(a,o,n[t].x,n[t].z,.35)){e=t;break}i.push(n[e]),a=n[e].x,o=n[e].z,s=e+1}return i}findNearestWalkableIndex(e,t){let n=Math.max(0,Math.min(this.cols-1,e)),r=Math.max(0,Math.min(this.rows-1,t)),i=r*this.cols+n;if(this.blocked[i]===0)return i;for(let e=1;e<=6;e++)for(let t=-e;t<=e;t++)for(let i=-e;i<=e;i++){if(Math.abs(t)!==e&&Math.abs(i)!==e)continue;let a=n+i,o=r+t;if(a<0||a>=this.cols||o<0||o>=this.rows)continue;let s=o*this.cols+a;if(this.blocked[s]===0)return s}return-1}toCol(e){return Math.floor((e-this.minX)/this.cellSize)}toRow(e){return Math.floor((e-this.minZ)/this.cellSize)}indexToWorld(e){let t=e%this.cols,n=(e-t)/this.cols;return{x:this.minX+(t+.5)*this.cellSize,z:this.minZ+(n+.5)*this.cellSize}}heuristic(e,t,n,r){let i=Math.abs(e-n),a=Math.abs(t-r);return Math.max(i,a)+.414*Math.min(i,a)}},N=class{ctx=null;noiseBuffer=null;shaperCurve=null;unlock(){if(!this.ctx){let e=window.AudioContext||window.webkitAudioContext;if(!e)return;this.ctx=new e,this.noiseBuffer=this.createNoiseBuffer(this.ctx,1.2),this.shaperCurve=this.createSoftClipCurve(2.6)}this.ctx.state===`suspended`&&this.ctx.resume()}getCtx(){return this.ctx||this.unlock(),this.ctx&&this.ctx.state===`running`?this.ctx:null}createNoiseBuffer(e,t){let n=Math.floor(e.sampleRate*t),r=e.createBuffer(1,n,e.sampleRate),i=r.getChannelData(0),a=0,o=0,s=0;for(let e=0;e<n;e++){let t=Math.random()*2-1;a=.997*a+t*.029,o=.985*o+t*.032,s=.95*s+t*.048,i[e]=Math.max(-1,Math.min(1,(a+o+s+t*.22)*1.65))}return r}createSoftClipCurve(e){let t=new Float32Array(new ArrayBuffer(2048));for(let n=0;n<512;n++){let r=n*2/512-1;t[n]=Math.tanh(r*e)}return t}makeShaper(e){let t=e.createWaveShaper();return t.curve=this.shaperCurve,t.oversample=`2x`,t}playWhoosh(e,t=0){let n=this.getCtx();if(!n||!this.noiseBuffer)return;let r=n.currentTime,i=e?.24:.14,a=n.createBufferSource();a.buffer=this.noiseBuffer;let o=n.createBiquadFilter();o.type=`bandpass`,o.Q.value=e?1.05:1.5,o.frequency.setValueAtTime(e?360+t*140:620,r),o.frequency.exponentialRampToValueAtTime(e?95:210,r+i);let s=n.createBiquadFilter();s.type=`lowpass`,s.frequency.setValueAtTime(e?720:1200,r);let c=n.createGain(),l=(e?.42:.22)+t*.16;c.gain.setValueAtTime(.001,r),c.gain.linearRampToValueAtTime(l,r+i*.24),c.gain.exponentialRampToValueAtTime(.001,r+i),a.connect(o).connect(s).connect(c).connect(n.destination),a.start(r),a.stop(r+i+.03)}playChargeReady(){let e=this.getCtx();if(!e||!this.noiseBuffer)return;let t=e.currentTime,n=this.makeShaper(e),r=e.createBiquadFilter();r.type=`lowpass`,r.frequency.setValueAtTime(580,t);let i=e.createGain();i.gain.setValueAtTime(.001,t),i.gain.linearRampToValueAtTime(.24,t+.018),i.gain.exponentialRampToValueAtTime(.001,t+.24),n.connect(r).connect(i).connect(e.destination);for(let r of[138,207]){let i=e.createOscillator();i.type=`sawtooth`,i.frequency.setValueAtTime(r,t),i.frequency.exponentialRampToValueAtTime(r*.94,t+.22),i.connect(n),i.start(t),i.stop(t+.25)}let a=e.createBufferSource();a.buffer=this.noiseBuffer;let o=e.createBiquadFilter();o.type=`bandpass`,o.frequency.setValueAtTime(420,t),o.Q.value=1.6;let s=e.createGain();s.gain.setValueAtTime(.22,t),s.gain.exponentialRampToValueAtTime(.001,t+.05),a.connect(o).connect(s).connect(e.destination),a.start(t),a.stop(t+.06)}playMeatHit(e,t=0){let n=this.getCtx();if(!n||!this.noiseBuffer)return;let r=n.currentTime,i=this.makeShaper(n),a=n.createOscillator();a.type=`triangle`,a.frequency.setValueAtTime(e?76+t*14:96,r),a.frequency.exponentialRampToValueAtTime(30,r+(e?.085:.06));let o=n.createGain();o.gain.setValueAtTime(e?.56+t*.16:.36,r),o.gain.exponentialRampToValueAtTime(.001,r+(e?.11:.075)),a.connect(i),i.connect(o).connect(n.destination),a.start(r),a.stop(r+.13);let s=n.createBufferSource();s.buffer=this.noiseBuffer;let c=n.createBiquadFilter();c.type=`lowpass`,c.frequency.setValueAtTime(e?480+t*180:680,r),c.frequency.exponentialRampToValueAtTime(140,r+(e?.16:.1)),c.Q.value=1.4;let l=n.createGain();l.gain.setValueAtTime(e?.65+t*.18:.42,r),l.gain.exponentialRampToValueAtTime(.001,r+(e?.18:.11)),s.connect(c).connect(l).connect(n.destination),s.start(r),s.stop(r+.2);let u=n.createBufferSource();u.buffer=this.noiseBuffer;let d=n.createBiquadFilter();d.type=`bandpass`,d.frequency.setValueAtTime(e?920:1250,r),d.Q.value=1.1;let f=n.createGain();f.gain.setValueAtTime(e?.26:.16,r),f.gain.exponentialRampToValueAtTime(.001,r+.038),u.connect(d).connect(f).connect(n.destination),u.start(r),u.stop(r+.05)}playWallClank(){let e=this.getCtx();if(!e||!this.noiseBuffer)return;let t=e.currentTime,n=e.createBufferSource();n.buffer=this.noiseBuffer;let r=e.createBiquadFilter();r.type=`lowpass`,r.frequency.setValueAtTime(620,t),r.frequency.exponentialRampToValueAtTime(160,t+.14);let i=e.createGain();i.gain.setValueAtTime(.55,t),i.gain.exponentialRampToValueAtTime(.001,t+.16),n.connect(r).connect(i).connect(e.destination),n.start(t),n.stop(t+.18);let a=this.makeShaper(e),o=e.createBiquadFilter();o.type=`lowpass`,o.frequency.setValueAtTime(1150,t),o.frequency.exponentialRampToValueAtTime(380,t+.18);let s=e.createGain();s.gain.setValueAtTime(.24,t),s.gain.exponentialRampToValueAtTime(.001,t+.2),a.connect(o).connect(s).connect(e.destination);for(let n of[285,452,668]){let r=e.createOscillator();r.type=`triangle`,r.frequency.setValueAtTime(n,t),r.frequency.exponentialRampToValueAtTime(n*.88,t+.18),r.connect(a),r.start(t),r.stop(t+.21)}}playAoESlam(){let e=this.getCtx();if(!e||!this.noiseBuffer)return;let t=e.currentTime,n=this.makeShaper(e),r=e.createOscillator();r.type=`triangle`,r.frequency.setValueAtTime(84,t),r.frequency.exponentialRampToValueAtTime(26,t+.26);let i=e.createGain();i.gain.setValueAtTime(.75,t),i.gain.exponentialRampToValueAtTime(.001,t+.34),r.connect(n).connect(i).connect(e.destination),r.start(t),r.stop(t+.36);let a=e.createBufferSource();a.buffer=this.noiseBuffer;let o=e.createBiquadFilter();o.type=`lowpass`,o.frequency.setValueAtTime(520,t),o.frequency.exponentialRampToValueAtTime(105,t+.34),o.Q.value=1.2;let s=e.createGain();a.connect(o).connect(s).connect(e.destination),s.gain.setValueAtTime(.62,t),s.gain.exponentialRampToValueAtTime(.001,t+.36),a.start(t),a.stop(t+.38)}playCounter(){let e=this.getCtx();if(!e||!this.noiseBuffer)return;let t=e.currentTime;this.playMeatHit(!0,.9);let n=this.makeShaper(e),r=e.createBiquadFilter();r.type=`lowpass`,r.frequency.setValueAtTime(1450,t),r.frequency.exponentialRampToValueAtTime(420,t+.28);let i=e.createGain();i.gain.setValueAtTime(.28,t),i.gain.exponentialRampToValueAtTime(.001,t+.3),n.connect(r).connect(i).connect(e.destination);for(let r of[220,330,554]){let i=e.createOscillator();i.type=`sawtooth`,i.frequency.setValueAtTime(r,t),i.frequency.exponentialRampToValueAtTime(r*.95,t+.28),i.connect(n),i.start(t),i.stop(t+.31)}}playBoneCrunch(){let e=this.getCtx();if(!e||!this.noiseBuffer)return;let t=e.currentTime;this.playMeatHit(!0,.75);for(let n of[0,.028]){let r=e.createBufferSource();r.buffer=this.noiseBuffer;let i=e.createBiquadFilter();i.type=`bandpass`,i.frequency.setValueAtTime(n===0?1180:860,t+n),i.Q.value=1.6;let a=e.createGain();a.gain.setValueAtTime(.42,t+n),a.gain.exponentialRampToValueAtTime(.001,t+n+.055),r.connect(i).connect(a).connect(e.destination),r.start(t+n),r.stop(t+n+.065)}}playGoreSplash(){let e=this.getCtx();if(!e||!this.noiseBuffer)return;let t=e.currentTime;this.playAoESlam(),this.playMeatHit(!0,1);let n=e.createBufferSource();n.buffer=this.noiseBuffer;let r=e.createBiquadFilter();r.type=`bandpass`,r.frequency.setValueAtTime(1550,t),r.frequency.exponentialRampToValueAtTime(320,t+.28),r.Q.value=.85;let i=e.createGain();i.gain.setValueAtTime(.001,t),i.gain.linearRampToValueAtTime(.46,t+.02),i.gain.exponentialRampToValueAtTime(.001,t+.3),n.connect(r).connect(i).connect(e.destination),n.start(t),n.stop(t+.32)}playExecute(){this.playGoreSplash()}playSnap(){let e=this.getCtx();if(!e||!this.noiseBuffer)return;let t=e.currentTime,n=e.createBufferSource();n.buffer=this.noiseBuffer;let r=e.createBiquadFilter();r.type=`bandpass`,r.frequency.setValueAtTime(1650,t),r.Q.value=1.4;let i=e.createGain();i.gain.setValueAtTime(.36,t),i.gain.exponentialRampToValueAtTime(.001,t+.05),n.connect(r).connect(i).connect(e.destination),n.start(t),n.stop(t+.065)}playBoltFire(e=!1){let t=this.getCtx();if(!t||!this.noiseBuffer)return;let n=t.currentTime,r=t.createOscillator();r.type=`triangle`,r.frequency.setValueAtTime(e?640:460,n),r.frequency.exponentialRampToValueAtTime(e?210:140,n+.12);let i=t.createGain();i.gain.setValueAtTime(e?.26:.18,n),i.gain.exponentialRampToValueAtTime(.001,n+.13),r.connect(i).connect(t.destination),r.start(n),r.stop(n+.15);let a=t.createBufferSource();a.buffer=this.noiseBuffer;let o=t.createBiquadFilter();o.type=`bandpass`,o.frequency.setValueAtTime(e?1100:750,n);let s=t.createGain();s.gain.setValueAtTime(.18,n),s.gain.exponentialRampToValueAtTime(.001,n+.07),a.connect(o).connect(s).connect(t.destination),a.start(n),a.stop(n+.08)}playLightning(e=!1){let t=this.getCtx();if(!t||!this.noiseBuffer)return;let n=t.currentTime,r=e?.42:.24,i=t.createBufferSource();i.buffer=this.noiseBuffer;let a=t.createBiquadFilter();a.type=`bandpass`,a.frequency.setValueAtTime(e?980:1450,n),a.frequency.exponentialRampToValueAtTime(220,n+r),a.Q.value=.9;let o=t.createGain();o.gain.setValueAtTime(e?.52:.3,n),o.gain.exponentialRampToValueAtTime(.001,n+r),i.connect(a).connect(o).connect(t.destination),i.start(n),i.stop(n+r+.02);let s=t.createOscillator();s.type=`sawtooth`,s.frequency.setValueAtTime(e?120:175,n),s.frequency.exponentialRampToValueAtTime(42,n+r);let c=t.createBiquadFilter();c.type=`lowpass`,c.frequency.setValueAtTime(640,n);let l=t.createGain();l.gain.setValueAtTime(e?.28:.16,n),l.gain.exponentialRampToValueAtTime(.001,n+r),s.connect(c).connect(l).connect(t.destination),s.start(n),s.stop(n+r+.02)}},ee=1e3,te=1001,ne=1002,P=1003,re=1004,ie=1005,ae=1006,oe=1007,se=1008,ce=1009,le=1010,ue=1011,de=1012,fe=1013,pe=1014,me=1015,he=1016,ge=1017,_e=1018,ve=1020,ye=35902,be=35899,xe=1021,Se=1022,Ce=1023,we=1026,Te=1027,Ee=1028,De=1029,Oe=1030,ke=1031,Ae=1033,je=33776,Me=33777,Ne=33778,Pe=33779,F=35840,Fe=35841,Ie=35842,Le=35843,I=36196,Re=37492,ze=37496,Be=37488,Ve=37489,He=37490,Ue=37491,We=37808,Ge=37809,Ke=37810,qe=37811,Je=37812,Ye=37813,Xe=37814,Ze=37815,Qe=37816,$e=37817,et=37818,tt=37819,nt=37820,rt=37821,it=36492,at=36494,ot=36495,st=36283,ct=36284,lt=36285,ut=36286,dt=2300,ft=2301,pt=2302,mt=2303,ht=2400,gt=2401,_t=2402,vt=3200,yt=`srgb`,bt=`srgb-linear`,xt=`linear`,St=`srgb`,Ct=7680,wt=35044,Tt=2e3;function Et(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}function Dt(e){return ArrayBuffer.isView(e)&&!(e instanceof DataView)}function Ot(e){return document.createElementNS(`http://www.w3.org/1999/xhtml`,e)}function kt(){let e=Ot(`canvas`);return e.style.display=`block`,e}var At={};function jt(...e){let t=`THREE.`+e.shift();console.log(t,...e)}function Mt(e){let t=e[0];if(typeof t==`string`&&t.startsWith(`TSL:`)){let t=e[1];t&&t.isStackTrace?e[0]+=` `+t.getLocation():e[1]=`Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.`}return e}function Nt(...e){e=Mt(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.warn(n.getError(t)):console.warn(t,...e)}}function Pt(...e){e=Mt(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.error(n.getError(t)):console.error(t,...e)}}function Ft(...e){let t=e.join(` `);t in At||(At[t]=!0,Nt(...e))}function It(e,t,n){return new Promise(function(r,i){function a(){switch(e.clientWaitSync(t,e.SYNC_FLUSH_COMMANDS_BIT,0)){case e.WAIT_FAILED:i();break;case e.TIMEOUT_EXPIRED:setTimeout(a,n);break;default:r()}}setTimeout(a,n)})}var Lt={0:0,2:6,4:4,3:5,1:1,6:2,7:7,5:3},Rt=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n!==void 0&&n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let r=n[e];if(r!==void 0){let e=r.indexOf(t);e!==-1&&r.splice(e,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let t=n.slice(0);for(let n=0,r=t.length;n<r;n++)t[n].call(this,e);e.target=null}}},zt=`00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff`.split(`.`),Bt=Math.PI/180,Vt=180/Math.PI;function Ht(){let e=Math.random()*0xffffffff|0,t=Math.random()*0xffffffff|0,n=Math.random()*0xffffffff|0,r=Math.random()*0xffffffff|0;return(zt[e&255]+zt[e>>8&255]+zt[e>>16&255]+zt[e>>24&255]+`-`+zt[t&255]+zt[t>>8&255]+`-`+zt[t>>16&15|64]+zt[t>>24&255]+`-`+zt[n&63|128]+zt[n>>8&255]+`-`+zt[n>>16&255]+zt[n>>24&255]+zt[r&255]+zt[r>>8&255]+zt[r>>16&255]+zt[r>>24&255]).toLowerCase()}function Ut(e,t,n){return Math.max(t,Math.min(n,e))}function Wt(e,t){return(e%t+t)%t}function Gt(e,t,n){return(1-n)*e+n*t}function Kt(e){return 2**Math.floor(Math.log(e)/Math.LN2)}function qt(e){switch(e.constructor){case Uint32Array:return 0xffffffff;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 0x7fffffff;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Jt(e,t){if(t.constructor===Float32Array)return e;let n=qt(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.max(e/n,-1)}function Yt(e,t){if(t.constructor===Float32Array)return e;let n=qt(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.round(e*n)}var Xt=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error(`THREE.Vector2: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error(`THREE.Vector2: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Ut(this.x,e.x,t.x),this.y=Ut(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=Ut(this.x,e,t),this.y=Ut(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Ut(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(Ut(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),i=this.x-e.x,a=this.y-e.y;return this.x=i*n-a*r+e.x,this.y=i*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Zt=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,i,a,o){let s=n[r+0],c=n[r+1],l=n[r+2],u=n[r+3],d=i[a+0],f=i[a+1],p=i[a+2],m=i[a+3];if(u!==m||s!==d||c!==f||l!==p){let e=s*d+c*f+l*p+u*m;e<0&&(d=-d,f=-f,p=-p,m=-m,e=-e);let t=1-o;if(e<.9995){let n=Math.acos(e),r=Math.sin(n);t=Math.sin(t*n)/r,o=Math.sin(o*n)/r,s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o}else{s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o;let e=1/Math.sqrt(s*s+c*c+l*l+u*u);s*=e,c*=e,l*=e,u*=e}}e[t]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,r,i,a){let o=n[r],s=n[r+1],c=n[r+2],l=n[r+3],u=i[a],d=i[a+1],f=i[a+2],p=i[a+3];return e[t]=o*p+l*u+s*f-c*d,e[t+1]=s*p+l*d+c*u-o*f,e[t+2]=c*p+l*f+o*d-s*u,e[t+3]=l*p-o*u-s*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,i=e._z,a=e._order,o=Math.cos,s=Math.sin,c=o(n/2),l=o(r/2),u=o(i/2),d=s(n/2),f=s(r/2),p=s(i/2);switch(a){case`XYZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`YXZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`ZXY`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`ZYX`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`YZX`:this._x=d*l*u+c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u-d*f*p;break;case`XZY`:this._x=d*l*u-c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u+d*f*p;break;default:Nt(`Quaternion: .setFromEuler() encountered an unknown order: `+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],i=t[8],a=t[1],o=t[5],s=t[9],c=t[2],l=t[6],u=t[10],d=n+o+u;if(d>0){let e=.5/Math.sqrt(d+1);this._w=.25/e,this._x=(l-s)*e,this._y=(i-c)*e,this._z=(a-r)*e}else if(n>o&&n>u){let e=2*Math.sqrt(1+n-o-u);this._w=(l-s)/e,this._x=.25*e,this._y=(r+a)/e,this._z=(i+c)/e}else if(o>u){let e=2*Math.sqrt(1+o-n-u);this._w=(i-c)/e,this._x=(r+a)/e,this._y=.25*e,this._z=(s+l)/e}else{let e=2*Math.sqrt(1+u-n-o);this._w=(a-r)/e,this._x=(i+c)/e,this._y=(s+l)/e,this._z=.25*e}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Ut(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x*=e,this._y*=e,this._z*=e,this._w*=e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=t._x,s=t._y,c=t._z,l=t._w;return this._x=n*l+a*o+r*c-i*s,this._y=r*l+a*s+i*o-n*c,this._z=i*l+a*c+n*s-r*o,this._w=a*l-n*o-r*s-i*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,r=-r,i=-i,a=-a,o=-o);let s=1-t;if(o<.9995){let e=Math.acos(o),c=Math.sin(e);s=Math.sin(s*e)/c,t=Math.sin(t*e)/c,this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this._onChangeCallback()}else this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),i=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),i*Math.sin(t),i*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},L=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error(`THREE.Vector3: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error(`THREE.Vector3: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion($t.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion($t.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6]*r,this.y=i[1]*t+i[4]*n+i[7]*r,this.z=i[2]*t+i[5]*n+i[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=e.elements,a=1/(i[3]*t+i[7]*n+i[11]*r+i[15]);return this.x=(i[0]*t+i[4]*n+i[8]*r+i[12])*a,this.y=(i[1]*t+i[5]*n+i[9]*r+i[13])*a,this.z=(i[2]*t+i[6]*n+i[10]*r+i[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=2*(a*r-o*n),l=2*(o*t-i*r),u=2*(i*n-a*t);return this.x=t+s*c+a*u-o*l,this.y=n+s*l+o*c-i*u,this.z=r+s*u+i*l-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[4]*n+i[8]*r,this.y=i[1]*t+i[5]*n+i[9]*r,this.z=i[2]*t+i[6]*n+i[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Ut(this.x,e.x,t.x),this.y=Ut(this.y,e.y,t.y),this.z=Ut(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=Ut(this.x,e,t),this.y=Ut(this.y,e,t),this.z=Ut(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Ut(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return Qt.copy(this).projectOnVector(e),this.sub(Qt)}reflect(e){return this.sub(Qt.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(Ut(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Qt=new L,$t=new Zt,en=class{static{this.prototype.isMatrix3=!0}constructor(e,t,n,r,i,a,o,s,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c)}set(e,t,n,r,i,a,o,s,c){let l=this.elements;return l[0]=e,l[1]=r,l[2]=o,l[3]=t,l[4]=i,l[5]=s,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[3],s=n[6],c=n[1],l=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=r[0],h=r[3],g=r[6],_=r[1],v=r[4],y=r[7],b=r[2],x=r[5],S=r[8];return i[0]=a*m+o*_+s*b,i[3]=a*h+o*v+s*x,i[6]=a*g+o*y+s*S,i[1]=c*m+l*_+u*b,i[4]=c*h+l*v+u*x,i[7]=c*g+l*y+u*S,i[2]=d*m+f*_+p*b,i[5]=d*h+f*v+p*x,i[8]=d*g+f*y+p*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8];return t*a*l-t*o*c-n*i*l+n*o*s+r*i*c-r*a*s}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=l*a-o*c,d=o*s-l*i,f=c*i-a*s,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(r*c-l*n)*m,e[2]=(o*n-r*a)*m,e[3]=d*m,e[4]=(l*t-r*s)*m,e[5]=(r*i-o*t)*m,e[6]=f*m,e[7]=(n*s-c*t)*m,e[8]=(a*t-n*i)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,i,a,o){let s=Math.cos(i),c=Math.sin(i);return this.set(n*s,n*c,-n*(s*a+c*o)+a+e,-r*c,r*s,-r*(-c*a+s*o)+o+t,0,0,1),this}scale(e,t){return Ft(`Matrix3: .scale() is deprecated. Use .makeScale() instead.`),this.premultiply(tn.makeScale(e,t)),this}rotate(e){return Ft(`Matrix3: .rotate() is deprecated. Use .makeRotation() instead.`),this.premultiply(tn.makeRotation(-e)),this}translate(e,t){return Ft(`Matrix3: .translate() is deprecated. Use .makeTranslation() instead.`),this.premultiply(tn.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<9;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},tn=new en,nn=new en().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),rn=new en().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function an(){let e={enabled:!0,workingColorSpace:bt,spaces:{},convert:function(e,t,n){return this.enabled===!1||t===n||!t||!n||(this.spaces[t].transfer===`srgb`&&(e.r=sn(e.r),e.g=sn(e.g),e.b=sn(e.b)),this.spaces[t].primaries!==this.spaces[n].primaries&&(e.applyMatrix3(this.spaces[t].toXYZ),e.applyMatrix3(this.spaces[n].fromXYZ)),this.spaces[n].transfer===`srgb`&&(e.r=cn(e.r),e.g=cn(e.g),e.b=cn(e.b))),e},workingToColorSpace:function(e,t){return this.convert(e,this.workingColorSpace,t)},colorSpaceToWorking:function(e,t){return this.convert(e,t,this.workingColorSpace)},getPrimaries:function(e){return this.spaces[e].primaries},getTransfer:function(e){return e===``?xt:this.spaces[e].transfer},getToneMappingMode:function(e){return this.spaces[e].outputColorSpaceConfig.toneMappingMode||`standard`},getLuminanceCoefficients:function(e,t=this.workingColorSpace){return e.fromArray(this.spaces[t].luminanceCoefficients)},define:function(e){Object.assign(this.spaces,e)},_getMatrix:function(e,t,n){return e.copy(this.spaces[n].fromXYZ).multiply(this.spaces[t].toXYZ)},_getDrawingBufferColorSpace:function(e){return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(e=this.workingColorSpace){return this.spaces[e].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],r=[.3127,.329];return e.define({[bt]:{primaries:t,whitePoint:r,transfer:xt,toXYZ:nn,fromXYZ:rn,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:yt},outputColorSpaceConfig:{drawingBufferColorSpace:yt}},[yt]:{primaries:t,whitePoint:r,transfer:St,toXYZ:nn,fromXYZ:rn,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:yt}}}),e}var on=an();function sn(e){return e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4}function cn(e){return e<.0031308?e*12.92:1.055*e**.41666-.055}var ln,un=class{static getDataURL(e,t=`image/png`){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>`u`)return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{ln===void 0&&(ln=Ot(`canvas`)),ln.width=e.width,ln.height=e.height;let t=ln.getContext(`2d`);e instanceof ImageData?t.putImageData(e,0,0):t.drawImage(e,0,0,e.width,e.height),n=ln}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let t=Ot(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),i=r.data;for(let e=0;e<i.length;e++)i[e]=sn(i[e]/255)*255;return n.putImageData(r,0,0),t}if(e.data){let t=e.data.slice(0);for(let e=0;e<t.length;e++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[e]=Math.floor(sn(t[e]/255)*255):t[e]=sn(t[e]);return{data:t,width:e.width,height:e.height}}return Nt(`ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.`),e}},dn=0,fn=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:dn++}),this.uuid=Ht(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<`u`&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<`u`&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t===null?e.set(0,0,0):e.set(t.width||0,t.height||0,t.depth||0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:``},r=this.data;if(r!==null){let e;if(Array.isArray(r)){e=[];for(let t=0,n=r.length;t<n;t++)r[t].isDataTexture?e.push(pn(r[t].image)):e.push(pn(r[t]))}else e=pn(r);n.url=e}return t||(e.images[this.uuid]=n),n}};function pn(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap?un.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(Nt(`Texture: Unable to serialize Texture.`),{})}var mn=0,hn=new L,gn=class e extends Rt{constructor(t=e.DEFAULT_IMAGE,n=e.DEFAULT_MAPPING,r=te,i=te,a=ae,o=se,s=Ce,c=ce,l=e.DEFAULT_ANISOTROPY,u=``){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:mn++}),this.uuid=Ht(),this.name=``,this.source=new fn(t),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=r,this.wrapT=i,this.magFilter=a,this.minFilter=o,this.anisotropy=l,this.format=s,this.internalFormat=null,this.type=c,this.offset=new Xt(0,0),this.repeat=new Xt(1,1),this.center=new Xt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new en,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(hn).x}get height(){return this.source.getSize(hn).y}get depth(){return this.source.getSize(hn).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){Nt(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?Nt(`Texture.setValues(): property '${t}' does not exist.`):r&&n&&r.isVector2&&n.isVector2||r&&n&&r.isVector3&&n.isVector3||r&&n&&r.isMatrix3&&n.isMatrix3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:`Texture`,generator:`Texture.toJSON`},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:`dispose`})}transformUv(e){if(this.mapping!==300)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case ee:e.x-=Math.floor(e.x);break;case te:e.x=e.x<0?0:1;break;case ne:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x-=Math.floor(e.x)}if(e.y<0||e.y>1)switch(this.wrapT){case ee:e.y-=Math.floor(e.y);break;case te:e.y=e.y<0?0:1;break;case ne:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y-=Math.floor(e.y)}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};gn.DEFAULT_IMAGE=null,gn.DEFAULT_MAPPING=300,gn.DEFAULT_ANISOTROPY=1;var _n=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,n=0,r=1){this.x=e,this.y=t,this.z=n,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw Error(`THREE.Vector4: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error(`THREE.Vector4: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w===void 0?1:e.w,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*i,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*i,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*i,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*i,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,r,i,a=.01,o=.1,s=e.elements,c=s[0],l=s[4],u=s[8],d=s[1],f=s[5],p=s[9],m=s[2],h=s[6],g=s[10];if(Math.abs(l-d)<a&&Math.abs(u-m)<a&&Math.abs(p-h)<a){if(Math.abs(l+d)<o&&Math.abs(u+m)<o&&Math.abs(p+h)<o&&Math.abs(c+f+g-3)<o)return this.set(1,0,0,0),this;t=Math.PI;let e=(c+1)/2,s=(f+1)/2,_=(g+1)/2,v=(l+d)/4,y=(u+m)/4,b=(p+h)/4;return e>s&&e>_?e<a?(n=0,r=.707106781,i=.707106781):(n=Math.sqrt(e),r=v/n,i=y/n):s>_?s<a?(n=.707106781,r=0,i=.707106781):(r=Math.sqrt(s),n=v/r,i=b/r):_<a?(n=.707106781,r=.707106781,i=0):(i=Math.sqrt(_),n=y/i,r=b/i),this.set(n,r,i,t),this}let _=Math.sqrt((h-p)*(h-p)+(u-m)*(u-m)+(d-l)*(d-l));return Math.abs(_)<.001&&(_=1),this.x=(h-p)/_,this.y=(u-m)/_,this.z=(d-l)/_,this.w=Math.acos((c+f+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Ut(this.x,e.x,t.x),this.y=Ut(this.y,e.y,t.y),this.z=Ut(this.z,e.z,t.z),this.w=Ut(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=Ut(this.x,e,t),this.y=Ut(this.y,e,t),this.z=Ut(this.z,e,t),this.w=Ut(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Ut(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},vn=class extends Rt{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:ae,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new _n(0,0,e,t),this.scissorTest=!1,this.viewport=new _n(0,0,e,t),this.textures=[];let r=n.count;for(let i=0;i<r;i++)this.textures[i]=new gn({width:e,height:t,depth:n.depth}),this.textures[i].isRenderTargetTexture=!0,this.textures[i].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:ae,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let e=0;e<this.textures.length;e++)this.textures[e].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,i=this.textures.length;r<i;r++)this.textures[r].image.width=e,this.textures[r].image.height=t,this.textures[r].image.depth=n,this.textures[r].isData3DTexture!==!0&&(this.textures[r].isArrayTexture=this.textures[r].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let n=Object.assign({},e.textures[t].image);this.textures[t].source=new fn(n)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null){if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture}else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:`dispose`})}},yn=class extends vn{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},bn=class extends gn{constructor(e=null,t=1,n=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=P,this.minFilter=P,this.wrapR=te,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},xn=class extends gn{constructor(e=null,t=1,n=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=P,this.minFilter=P,this.wrapR=te,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}},Sn=class e{static{this.prototype.isMatrix4=!0}constructor(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h)}set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=i,g[5]=a,g[9]=o,g[13]=s,g[2]=c,g[6]=l,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=m,g[15]=h,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new e().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,r=1/Cn.setFromMatrixColumn(e,0).length(),i=1/Cn.setFromMatrixColumn(e,1).length(),a=1/Cn.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*i,t[5]=n[5]*i,t[6]=n[6]*i,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,i=e.z,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i);if(e.order===`XYZ`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=-s*u,t[8]=c,t[1]=n+r*c,t[5]=e-i*c,t[9]=-o*s,t[2]=i-e*c,t[6]=r+n*c,t[10]=a*s}else if(e.order===`YXZ`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e+i*o,t[4]=r*o-n,t[8]=a*c,t[1]=a*u,t[5]=a*l,t[9]=-o,t[2]=n*o-r,t[6]=i+e*o,t[10]=a*s}else if(e.order===`ZXY`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e-i*o,t[4]=-a*u,t[8]=r+n*o,t[1]=n+r*o,t[5]=a*l,t[9]=i-e*o,t[2]=-a*c,t[6]=o,t[10]=a*s}else if(e.order===`ZYX`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=r*c-n,t[8]=e*c+i,t[1]=s*u,t[5]=i*c+e,t[9]=n*c-r,t[2]=-c,t[6]=o*s,t[10]=a*s}else if(e.order===`YZX`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=i-e*u,t[8]=r*u+n,t[1]=u,t[5]=a*l,t[9]=-o*l,t[2]=-c*l,t[6]=n*u+r,t[10]=e-i*u}else if(e.order===`XZY`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=-u,t[8]=c*l,t[1]=e*u+i,t[5]=a*l,t[9]=n*u-r,t[2]=r*u-n,t[6]=o*l,t[10]=i*u+e}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Tn,e,En)}lookAt(e,t,n){let r=this.elements;return kn.subVectors(e,t),kn.lengthSq()===0&&(kn.z=1),kn.normalize(),Dn.crossVectors(n,kn),Dn.lengthSq()===0&&(Math.abs(n.z)===1?kn.x+=1e-4:kn.z+=1e-4,kn.normalize(),Dn.crossVectors(n,kn)),Dn.normalize(),On.crossVectors(kn,Dn),r[0]=Dn.x,r[4]=On.x,r[8]=kn.x,r[1]=Dn.y,r[5]=On.y,r[9]=kn.y,r[2]=Dn.z,r[6]=On.z,r[10]=kn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[4],s=n[8],c=n[12],l=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],h=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],x=r[0],S=r[4],C=r[8],w=r[12],T=r[1],E=r[5],D=r[9],O=r[13],k=r[2],A=r[6],j=r[10],M=r[14],N=r[3],ee=r[7],te=r[11],ne=r[15];return i[0]=a*x+o*T+s*k+c*N,i[4]=a*S+o*E+s*A+c*ee,i[8]=a*C+o*D+s*j+c*te,i[12]=a*w+o*O+s*M+c*ne,i[1]=l*x+u*T+d*k+f*N,i[5]=l*S+u*E+d*A+f*ee,i[9]=l*C+u*D+d*j+f*te,i[13]=l*w+u*O+d*M+f*ne,i[2]=p*x+m*T+h*k+g*N,i[6]=p*S+m*E+h*A+g*ee,i[10]=p*C+m*D+h*j+g*te,i[14]=p*w+m*O+h*M+g*ne,i[3]=_*x+v*T+y*k+b*N,i[7]=_*S+v*E+y*A+b*ee,i[11]=_*C+v*D+y*j+b*te,i[15]=_*w+v*O+y*M+b*ne,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[12],a=e[1],o=e[5],s=e[9],c=e[13],l=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],h=e[11],g=e[15],_=s*f-c*d,v=o*f-c*u,y=o*d-s*u,b=a*f-c*l,x=a*d-s*l,S=a*u-o*l;return t*(m*_-h*v+g*y)-n*(p*_-h*b+g*x)+r*(p*v-m*b+g*S)-i*(p*y-m*x+h*S)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[1],a=e[5],o=e[9],s=e[2],c=e[6],l=e[10];return t*(a*l-o*c)-n*(i*l-o*s)+r*(i*c-a*s)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],h=e[14],g=e[15],_=t*o-n*a,v=t*s-r*a,y=t*c-i*a,b=n*s-r*o,x=n*c-i*o,S=r*c-i*s,C=l*m-u*p,w=l*h-d*p,T=l*g-f*p,E=u*h-d*m,D=u*g-f*m,O=d*g-f*h,k=_*O-v*D+y*E+b*T-x*w+S*C;if(k===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/k;return e[0]=(o*O-s*D+c*E)*A,e[1]=(r*D-n*O-i*E)*A,e[2]=(m*S-h*x+g*b)*A,e[3]=(d*x-u*S-f*b)*A,e[4]=(s*T-a*O-c*w)*A,e[5]=(t*O-r*T+i*w)*A,e[6]=(h*y-p*S-g*v)*A,e[7]=(l*S-d*y+f*v)*A,e[8]=(a*D-o*T+c*C)*A,e[9]=(n*T-t*D-i*C)*A,e[10]=(p*x-m*y+g*_)*A,e[11]=(u*y-l*x-f*_)*A,e[12]=(o*w-a*E-s*C)*A,e[13]=(t*E-n*w+r*C)*A,e[14]=(m*v-p*b-h*_)*A,e[15]=(l*b-u*v+d*_)*A,this}scale(e){let t=this.elements,n=e.x,r=e.y,i=e.z;return t[0]*=n,t[4]*=r,t[8]*=i,t[1]*=n,t[5]*=r,t[9]*=i,t[2]*=n,t[6]*=r,t[10]*=i,t[3]*=n,t[7]*=r,t[11]*=i,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),i=1-n,a=e.x,o=e.y,s=e.z,c=i*a,l=i*o;return this.set(c*a+n,c*o-r*s,c*s+r*o,0,c*o+r*s,l*o+n,l*s-r*a,0,c*s-r*o,l*s+r*a,i*s*s+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,i,a){return this.set(1,n,i,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,i=t._x,a=t._y,o=t._z,s=t._w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements;e.x=r[12],e.y=r[13],e.z=r[14];let i=this.determinantAffine();if(i===0)return n.set(1,1,1),t.identity(),this;let a=Cn.set(r[0],r[1],r[2]).length(),o=Cn.set(r[4],r[5],r[6]).length(),s=Cn.set(r[8],r[9],r[10]).length();i<0&&(a=-a),wn.copy(this);let c=1/a,l=1/o,u=1/s;return wn.elements[0]*=c,wn.elements[1]*=c,wn.elements[2]*=c,wn.elements[4]*=l,wn.elements[5]*=l,wn.elements[6]*=l,wn.elements[8]*=u,wn.elements[9]*=u,wn.elements[10]*=u,t.setFromRotationMatrix(wn),n.x=a,n.y=o,n.z=s,this}makePerspective(e,t,n,r,i,a,o=Tt,s=!1){let c=this.elements,l=2*i/(t-e),u=2*i/(n-r),d=(t+e)/(t-e),f=(n+r)/(n-r),p,m;if(s)p=i/(a-i),m=a*i/(a-i);else if(o===2e3)p=-(a+i)/(a-i),m=-2*a*i/(a-i);else if(o===2001)p=-a/(a-i),m=-a*i/(a-i);else throw Error(`THREE.Matrix4.makePerspective(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,r,i,a,o=Tt,s=!1){let c=this.elements,l=2/(t-e),u=2/(n-r),d=-(t+e)/(t-e),f=-(n+r)/(n-r),p,m;if(s)p=1/(a-i),m=a/(a-i);else if(o===2e3)p=-2/(a-i),m=-(a+i)/(a-i);else if(o===2001)p=-1/(a-i),m=-i/(a-i);else throw Error(`THREE.Matrix4.makeOrthographic(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<16;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},Cn=new L,wn=new Sn,Tn=new L(0,0,0),En=new L(1,1,1),Dn=new L,On=new L,kn=new L,An=new Sn,jn=new Zt,Mn=class e{constructor(t=0,n=0,r=0,i=e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=r,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,i=r[0],a=r[4],o=r[8],s=r[1],c=r[5],l=r[9],u=r[2],d=r[6],f=r[10];switch(t){case`XYZ`:this._y=Math.asin(Ut(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-a,i)):(this._x=Math.atan2(d,c),this._z=0);break;case`YXZ`:this._x=Math.asin(-Ut(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(s,c)):(this._y=Math.atan2(-u,i),this._z=0);break;case`ZXY`:this._x=Math.asin(Ut(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(s,i));break;case`ZYX`:this._y=Math.asin(-Ut(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(s,i)):(this._x=0,this._z=Math.atan2(-a,c));break;case`YZX`:this._z=Math.asin(Ut(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,i)):(this._x=0,this._y=Math.atan2(o,f));break;case`XZY`:this._z=Math.asin(-Ut(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,i)):(this._x=Math.atan2(-l,f),this._y=0);break;default:Nt(`Euler: .setFromRotationMatrix() encountered an unknown order: `+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return An.makeRotationFromQuaternion(e),this.setFromRotationMatrix(An,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return jn.setFromEuler(this),this.setFromQuaternion(jn,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Mn.DEFAULT_ORDER=`XYZ`;var Nn=class{constructor(){this.mask=1}set(e){this.mask=1<<e>>>0}enable(e){this.mask|=1<<e}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e}disable(e){this.mask&=~(1<<e)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return!!(this.mask&1<<e)}},Pn=0,Fn=new L,In=new Zt,Ln=new Sn,Rn=new L,zn=new L,Bn=new L,Vn=new Zt,Hn=new L(1,0,0),Un=new L(0,1,0),Wn=new L(0,0,1),Gn={type:`added`},Kn={type:`removed`},qn={type:`childadded`,child:null},Jn={type:`childremoved`,child:null},Yn=class e extends Rt{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Pn++}),this.uuid=Ht(),this.name=``,this.type=`Object3D`,this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new L,n=new Mn,r=new Zt,i=new L(1,1,1);function a(){r.setFromEuler(n,!1)}function o(){n.setFromQuaternion(r,void 0,!1)}n._onChange(a),r._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new Sn},normalMatrix:{value:new en}}),this.matrix=new Sn,this.matrixWorld=new Sn,this.matrixAutoUpdate=e.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=e.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Nn,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return In.setFromAxisAngle(e,t),this.quaternion.multiply(In),this}rotateOnWorldAxis(e,t){return In.setFromAxisAngle(e,t),this.quaternion.premultiply(In),this}rotateX(e){return this.rotateOnAxis(Hn,e)}rotateY(e){return this.rotateOnAxis(Un,e)}rotateZ(e){return this.rotateOnAxis(Wn,e)}translateOnAxis(e,t){return Fn.copy(e).applyQuaternion(this.quaternion),this.position.add(Fn.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Hn,e)}translateY(e){return this.translateOnAxis(Un,e)}translateZ(e){return this.translateOnAxis(Wn,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Ln.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Rn.copy(e):Rn.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),zn.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Ln.lookAt(zn,Rn,this.up):Ln.lookAt(Rn,zn,this.up),this.quaternion.setFromRotationMatrix(Ln),r&&(Ln.extractRotation(r.matrixWorld),In.setFromRotationMatrix(Ln),this.quaternion.premultiply(In.invert()))}add(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return e===this?(Pt(`Object3D.add: object can't be added as a child of itself.`,e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Gn),qn.child=e,this.dispatchEvent(qn),qn.child=null):Pt(`Object3D.add: object not an instance of THREE.Object3D.`,e),this)}remove(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.remove(arguments[e]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Kn),Jn.child=e,this.dispatchEvent(Jn),Jn.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Ln.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Ln.multiply(e.parent.matrixWorld)),e.applyMatrix4(Ln),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Gn),qn.child=e,this.dispatchEvent(qn),qn.child=null,this}getObjectById(e){return this.getObjectByProperty(`id`,e)}getObjectByName(e){return this.getObjectByProperty(`name`,e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(zn,e,Bn),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(zn,Vn,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,r=e.z,i=this.matrix.elements;i[12]+=t-i[0]*t-i[4]*n-i[8]*r,i[13]+=n-i[1]*t-i[5]*n-i[9]*r,i[14]+=r-i[2]*t-i[6]*n-i[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let r=this.parent;if(e===!0&&r!==null&&r.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let e=this.children;for(let t=0,r=e.length;t<r;t++)e[t].updateWorldMatrix(!1,!0,n)}}toJSON(e){let t=e===void 0||typeof e==`string`,n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:`Object`,generator:`Object3D.toJSON`});let r={};r.uuid=this.uuid,r.type=this.type,r.name=this.name,r.castShadow=this.castShadow,r.receiveShadow=this.receiveShadow,r.visible=this.visible,r.frustumCulled=this.frustumCulled,r.renderOrder=this.renderOrder,r.static=this.static,r.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(r.type=`InstancedMesh`,r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type=`BatchedMesh`,r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(e=>({...e,boundingBox:e.boundingBox?e.boundingBox.toJSON():void 0,boundingSphere:e.boundingSphere?e.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(e=>({...e})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function i(t,n){return t[n.uuid]===void 0&&(t[n.uuid]=n.toJSON(e)),n.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=i(e.geometries,this.geometry);let t=this.geometry.parameters;if(t!==void 0&&t.shapes!==void 0){let n=t.shapes;if(Array.isArray(n))for(let t=0,r=n.length;t<r;t++){let r=n[t];i(e.shapes,r)}else i(e.shapes,n)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(i(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0){if(Array.isArray(this.material)){let t=[];for(let n=0,r=this.material.length;n<r;n++)t.push(i(e.materials,this.material[n]));r.material=t}else r.material=i(e.materials,this.material)}if(this.children.length>0){r.children=[];for(let t=0;t<this.children.length;t++)r.children.push(this.children[t].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let t=0;t<this.animations.length;t++){let n=this.animations[t];r.animations.push(i(e.animations,n))}}if(t){let t=a(e.geometries),r=a(e.materials),i=a(e.textures),o=a(e.images),s=a(e.shapes),c=a(e.skeletons),l=a(e.animations),u=a(e.nodes);t.length>0&&(n.geometries=t),r.length>0&&(n.materials=r),i.length>0&&(n.textures=i),o.length>0&&(n.images=o),s.length>0&&(n.shapes=s),c.length>0&&(n.skeletons=c),l.length>0&&(n.animations=l),u.length>0&&(n.nodes=u)}return n.object=r,n;function a(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot===null?null:e.pivot.clone(),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let t=0;t<e.children.length;t++){let n=e.children[t];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:`dispose`})}};Yn.DEFAULT_UP=new L(0,1,0),Yn.DEFAULT_MATRIX_AUTO_UPDATE=!0,Yn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var R=class extends Yn{constructor(){super(),this.isGroup=!0,this.type=`Group`}},Xn={type:`move`},Zn=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new R,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new R,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new L,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new L),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new R,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new L,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new L,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:`connected`,data:e}),this}disconnect(e){return this.dispatchEvent({type:`disconnected`,data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,i=null,a=null,o=this._targetRay,s=this._grip,c=this._hand;if(e&&t.session.visibilityState!==`visible-blurred`){if(c&&e.hand){a=!0;for(let r of e.hand.values()){let e=t.getJointPose(r,n),i=this._getHandJoint(c,r);e!==null&&(i.matrix.fromArray(e.transform.matrix),i.matrix.decompose(i.position,i.quaternion,i.scale),i.matrixWorldNeedsUpdate=!0,i.jointRadius=e.radius),i.visible=e!==null}let r=c.joints[`index-finger-tip`],i=c.joints[`thumb-tip`],o=r.position.distanceTo(i.position);c.inputState.pinching&&o>.025?(c.inputState.pinching=!1,this.dispatchEvent({type:`pinchend`,handedness:e.handedness,target:this})):!c.inputState.pinching&&o<=.015&&(c.inputState.pinching=!0,this.dispatchEvent({type:`pinchstart`,handedness:e.handedness,target:this}))}else s!==null&&e.gripSpace&&(i=t.getPose(e.gripSpace,n),i!==null&&(s.matrix.fromArray(i.transform.matrix),s.matrix.decompose(s.position,s.quaternion,s.scale),s.matrixWorldNeedsUpdate=!0,i.linearVelocity?(s.hasLinearVelocity=!0,s.linearVelocity.copy(i.linearVelocity)):s.hasLinearVelocity=!1,i.angularVelocity?(s.hasAngularVelocity=!0,s.angularVelocity.copy(i.angularVelocity)):s.hasAngularVelocity=!1,s.eventsEnabled&&s.dispatchEvent({type:`gripUpdated`,data:e,target:this})));o!==null&&(r=t.getPose(e.targetRaySpace,n),r===null&&i!==null&&(r=i),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Xn)))}return o!==null&&(o.visible=r!==null),s!==null&&(s.visible=i!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new R;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},Qn={aliceblue:0xf0f8ff,antiquewhite:0xfaebd7,aqua:65535,aquamarine:8388564,azure:0xf0ffff,beige:0xf5f5dc,bisque:0xffe4c4,black:0,blanchedalmond:0xffebcd,blue:255,blueviolet:9055202,brown:0xa52a2a,burlywood:0xdeb887,cadetblue:6266528,chartreuse:8388352,chocolate:0xd2691e,coral:0xff7f50,cornflowerblue:6591981,cornsilk:0xfff8dc,crimson:0xdc143c,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:0xb8860b,darkgray:0xa9a9a9,darkgreen:25600,darkgrey:0xa9a9a9,darkkhaki:0xbdb76b,darkmagenta:9109643,darkolivegreen:5597999,darkorange:0xff8c00,darkorchid:0x9932cc,darkred:9109504,darksalmon:0xe9967a,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:0xff1493,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:0xb22222,floralwhite:0xfffaf0,forestgreen:2263842,fuchsia:0xff00ff,gainsboro:0xdcdcdc,ghostwhite:0xf8f8ff,gold:0xffd700,goldenrod:0xdaa520,gray:8421504,green:32768,greenyellow:0xadff2f,grey:8421504,honeydew:0xf0fff0,hotpink:0xff69b4,indianred:0xcd5c5c,indigo:4915330,ivory:0xfffff0,khaki:0xf0e68c,lavender:0xe6e6fa,lavenderblush:0xfff0f5,lawngreen:8190976,lemonchiffon:0xfffacd,lightblue:0xadd8e6,lightcoral:0xf08080,lightcyan:0xe0ffff,lightgoldenrodyellow:0xfafad2,lightgray:0xd3d3d3,lightgreen:9498256,lightgrey:0xd3d3d3,lightpink:0xffb6c1,lightsalmon:0xffa07a,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:0xb0c4de,lightyellow:0xffffe0,lime:65280,limegreen:3329330,linen:0xfaf0e6,magenta:0xff00ff,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:0xba55d3,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:0xc71585,midnightblue:1644912,mintcream:0xf5fffa,mistyrose:0xffe4e1,moccasin:0xffe4b5,navajowhite:0xffdead,navy:128,oldlace:0xfdf5e6,olive:8421376,olivedrab:7048739,orange:0xffa500,orangered:0xff4500,orchid:0xda70d6,palegoldenrod:0xeee8aa,palegreen:0x98fb98,paleturquoise:0xafeeee,palevioletred:0xdb7093,papayawhip:0xffefd5,peachpuff:0xffdab9,peru:0xcd853f,pink:0xffc0cb,plum:0xdda0dd,powderblue:0xb0e0e6,purple:8388736,rebeccapurple:6697881,red:0xff0000,rosybrown:0xbc8f8f,royalblue:4286945,saddlebrown:9127187,salmon:0xfa8072,sandybrown:0xf4a460,seagreen:3050327,seashell:0xfff5ee,sienna:0xa0522d,silver:0xc0c0c0,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:0xfffafa,springgreen:65407,steelblue:4620980,tan:0xd2b48c,teal:32896,thistle:0xd8bfd8,tomato:0xff6347,turquoise:4251856,violet:0xee82ee,wheat:0xf5deb3,white:0xffffff,whitesmoke:0xf5f5f5,yellow:0xffff00,yellowgreen:0x9acd32},$n={h:0,s:0,l:0},er={h:0,s:0,l:0};function tr(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<.5?t:n<2/3?e+(t-e)*6*(2/3-n):e}var nr=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let t=e;t&&t.isColor?this.copy(t):typeof t==`number`?this.setHex(t):typeof t==`string`&&this.setStyle(t)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=yt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,on.colorSpaceToWorking(this,t),this}setRGB(e,t,n,r=on.workingColorSpace){return this.r=e,this.g=t,this.b=n,on.colorSpaceToWorking(this,r),this}setHSL(e,t,n,r=on.workingColorSpace){if(e=Wt(e,1),t=Ut(t,0,1),n=Ut(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,i=2*n-r;this.r=tr(i,r,e+1/3),this.g=tr(i,r,e),this.b=tr(i,r,e-1/3)}return on.colorSpaceToWorking(this,r),this}setStyle(e,t=yt){function n(t){t!==void 0&&parseFloat(t)<1&&Nt(`Color: Alpha component of `+e+` will be ignored.`)}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let i,a=r[1],o=r[2];switch(a){case`rgb`:case`rgba`:if(i=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(255,parseInt(i[1],10))/255,Math.min(255,parseInt(i[2],10))/255,Math.min(255,parseInt(i[3],10))/255,t);if(i=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(100,parseFloat(i[1]))/100,Math.min(100,parseFloat(i[2]))/100,Math.min(100,parseFloat(i[3]))/100,t);break;case`hsl`:case`hsla`:if(i=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setHSL(parseFloat(i[1])/360,parseFloat(i[2])/100,parseFloat(i[3])/100,t);break;default:Nt(`Color: Unknown color model `+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let n=r[1],i=n.length;if(i===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,t);if(i===6)return this.setHex(parseInt(n,16),t);Nt(`Color: Invalid hex color `+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=yt){let n=Qn[e.toLowerCase()];return n===void 0?Nt(`Color: Unknown color `+e):this.setHex(n,t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=sn(e.r),this.g=sn(e.g),this.b=sn(e.b),this}copyLinearToSRGB(e){return this.r=cn(e.r),this.g=cn(e.g),this.b=cn(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=yt){return on.workingToColorSpace(rr.copy(this),e),Math.round(Ut(rr.r*255,0,255))*65536+Math.round(Ut(rr.g*255,0,255))*256+Math.round(Ut(rr.b*255,0,255))}getHexString(e=yt){return(`000000`+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=on.workingColorSpace){on.workingToColorSpace(rr.copy(this),t);let n=rr.r,r=rr.g,i=rr.b,a=Math.max(n,r,i),o=Math.min(n,r,i),s,c,l=(o+a)/2;if(o===a)s=0,c=0;else{let e=a-o;switch(c=l<=.5?e/(a+o):e/(2-a-o),a){case n:s=(r-i)/e+(r<i?6:0);break;case r:s=(i-n)/e+2;break;case i:s=(n-r)/e+4}s/=6}return e.h=s,e.s=c,e.l=l,e}getRGB(e,t=on.workingColorSpace){return on.workingToColorSpace(rr.copy(this),t),e.r=rr.r,e.g=rr.g,e.b=rr.b,e}getStyle(e=yt){on.workingToColorSpace(rr.copy(this),e);let t=rr.r,n=rr.g,r=rr.b;return e===`srgb`?`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`:`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`}offsetHSL(e,t,n){return this.getHSL($n),this.setHSL($n.h+e,$n.s+t,$n.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL($n),e.getHSL(er);let n=Gt($n.h,er.h,t),r=Gt($n.s,er.s,t),i=Gt($n.l,er.l,t);return this.setHSL(n,r,i),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,i=e.elements;return this.r=i[0]*t+i[3]*n+i[6]*r,this.g=i[1]*t+i[4]*n+i[7]*r,this.b=i[2]*t+i[5]*n+i[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},rr=new nr;nr.NAMES=Qn;var ir=class e{constructor(e,t=25e-5){this.isFogExp2=!0,this.name=``,this.color=new nr(e),this.density=t}clone(){return new e(this.color,this.density)}toJSON(){return{type:`FogExp2`,name:this.name,color:this.color.getHex(),density:this.density}}},ar=class extends Yn{constructor(){super(),this.isScene=!0,this.type=`Scene`,this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Mn,this.environmentIntensity=1,this.environmentRotation=new Mn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background===null?null:e.background.clone(),this.environment=e.environment===null?null:e.environment.clone(),this.fog=e.fog===null?null:e.fog.clone(),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial===null?null:e.overrideMaterial.clone(),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},or=new L,sr=new L,cr=new L,lr=new L,ur=new L,dr=new L,fr=new L,pr=new L,mr=new L,hr=new L,gr=new _n,_r=new _n,vr=new _n,yr=class e{constructor(e=new L,t=new L,n=new L){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),or.subVectors(e,t),r.cross(or);let i=r.lengthSq();return i>0?r.multiplyScalar(1/Math.sqrt(i)):r.set(0,0,0)}static getBarycoord(e,t,n,r,i){or.subVectors(r,t),sr.subVectors(n,t),cr.subVectors(e,t);let a=or.dot(or),o=or.dot(sr),s=or.dot(cr),c=sr.dot(sr),l=sr.dot(cr),u=a*c-o*o;if(u===0)return i.set(0,0,0),null;let d=1/u,f=(c*s-o*l)*d,p=(a*l-o*s)*d;return i.set(1-f-p,p,f)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,lr)!==null&&lr.x>=0&&lr.y>=0&&lr.x+lr.y<=1}static getInterpolation(e,t,n,r,i,a,o,s){return this.getBarycoord(e,t,n,r,lr)===null?(s.x=0,s.y=0,`z`in s&&(s.z=0),`w`in s&&(s.w=0),null):(s.setScalar(0),s.addScaledVector(i,lr.x),s.addScaledVector(a,lr.y),s.addScaledVector(o,lr.z),s)}static getInterpolatedAttribute(e,t,n,r,i,a){return gr.setScalar(0),_r.setScalar(0),vr.setScalar(0),gr.fromBufferAttribute(e,t),_r.fromBufferAttribute(e,n),vr.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(gr,i.x),a.addScaledVector(_r,i.y),a.addScaledVector(vr,i.z),a}static isFrontFacing(e,t,n,r){return or.subVectors(n,t),sr.subVectors(e,t),or.cross(sr).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return or.subVectors(this.c,this.b),sr.subVectors(this.a,this.b),or.cross(sr).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return e.getNormal(this.a,this.b,this.c,t)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return e.getBarycoord(t,this.a,this.b,this.c,n)}getInterpolation(t,n,r,i,a){return e.getInterpolation(t,this.a,this.b,this.c,n,r,i,a)}containsPoint(t){return e.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return e.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,i=this.c,a,o;ur.subVectors(r,n),dr.subVectors(i,n),pr.subVectors(e,n);let s=ur.dot(pr),c=dr.dot(pr);if(s<=0&&c<=0)return t.copy(n);mr.subVectors(e,r);let l=ur.dot(mr),u=dr.dot(mr);if(l>=0&&u<=l)return t.copy(r);let d=s*u-l*c;if(d<=0&&s>=0&&l<=0&&s-l>0)return a=s/(s-l),t.copy(n).addScaledVector(ur,a);hr.subVectors(e,i);let f=ur.dot(hr),p=dr.dot(hr);if(p>=0&&f<=p)return t.copy(i);let m=f*c-s*p;if(m<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(dr,o);let h=l*p-f*u;if(h<=0&&u-l>=0&&f-p>=0)return fr.subVectors(i,r),o=(u-l)/(u-l+(f-p)),t.copy(r).addScaledVector(fr,o);let g=1/(h+m+d);return a=m*g,o=d*g,t.copy(n).addScaledVector(ur,a).addScaledVector(dr,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},br=class{constructor(e=new L(1/0,1/0,1/0),t=new L(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Sr.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Sr.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=Sr.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute(`position`);if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let t=0,n=r.count;t<n;t++)e.isMesh===!0?e.getVertexPosition(t,Sr):Sr.fromBufferAttribute(r,t),Sr.applyMatrix4(e.matrixWorld),this.expandByPoint(Sr);else e.boundingBox===void 0?(n.boundingBox===null&&n.computeBoundingBox(),Cr.copy(n.boundingBox)):(e.boundingBox===null&&e.computeBoundingBox(),Cr.copy(e.boundingBox)),Cr.applyMatrix4(e.matrixWorld),this.union(Cr)}let r=e.children;for(let e=0,n=r.length;e<n;e++)this.expandByObject(r[e],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Sr),Sr.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Ar),jr.subVectors(this.max,Ar),wr.subVectors(e.a,Ar),Tr.subVectors(e.b,Ar),Er.subVectors(e.c,Ar),Dr.subVectors(Tr,wr),Or.subVectors(Er,Tr),kr.subVectors(wr,Er);let t=[0,-Dr.z,Dr.y,0,-Or.z,Or.y,0,-kr.z,kr.y,Dr.z,0,-Dr.x,Or.z,0,-Or.x,kr.z,0,-kr.x,-Dr.y,Dr.x,0,-Or.y,Or.x,0,-kr.y,kr.x,0];return!Pr(t,wr,Tr,Er,jr)||(t=[1,0,0,0,1,0,0,0,1],!Pr(t,wr,Tr,Er,jr))?!1:(Mr.crossVectors(Dr,Or),t=[Mr.x,Mr.y,Mr.z],Pr(t,wr,Tr,Er,jr))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Sr).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Sr).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()||(xr[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),xr[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),xr[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),xr[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),xr[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),xr[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),xr[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),xr[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(xr)),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},xr=[new L,new L,new L,new L,new L,new L,new L,new L],Sr=new L,Cr=new br,wr=new L,Tr=new L,Er=new L,Dr=new L,Or=new L,kr=new L,Ar=new L,jr=new L,Mr=new L,Nr=new L;function Pr(e,t,n,r,i){for(let a=0,o=e.length-3;a<=o;a+=3){Nr.fromArray(e,a);let o=i.x*Math.abs(Nr.x)+i.y*Math.abs(Nr.y)+i.z*Math.abs(Nr.z),s=t.dot(Nr),c=n.dot(Nr),l=r.dot(Nr);if(Math.max(-Math.max(s,c,l),Math.min(s,c,l))>o)return!1}return!0}var Fr=new L,Ir=new Xt,Lr=0,Rr=class extends Rt{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw TypeError(`THREE.BufferAttribute: array should be a Typed Array.`);this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Lr++}),this.name=``,this.array=e,this.itemSize=t,this.count=e===void 0?0:e.length/t,this.normalized=n,this.usage=wt,this.updateRanges=[],this.gpuType=me,this.version=0,this._normalizationScale=e===void 0?void 0:qt(e)}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,i=this.itemSize;r<i;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Ir.fromBufferAttribute(this,t),Ir.applyMatrix3(e),this.setXY(t,Ir.x,Ir.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Fr.fromBufferAttribute(this,t),Fr.applyMatrix3(e),this.setXYZ(t,Fr.x,Fr.y,Fr.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Fr.fromBufferAttribute(this,t),Fr.applyMatrix4(e),this.setXYZ(t,Fr.x,Fr.y,Fr.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Fr.fromBufferAttribute(this,t),Fr.applyNormalMatrix(e),this.setXYZ(t,Fr.x,Fr.y,Fr.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Fr.fromBufferAttribute(this,t),Fr.transformDirection(e),this.setXYZ(t,Fr.x,Fr.y,Fr.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=i,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:`dispose`})}_denormalize(e){let t=this._normalizationScale;return t===void 0?Jt(e,this.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?Yt(e,this.array):Math.round(e*t)}},zr=class extends Rr{constructor(e,t,n){super(new Uint16Array(e),t,n)}},Br=class extends Rr{constructor(e,t,n){super(new Uint32Array(e),t,n)}},Vr=class extends Rr{constructor(e,t,n){super(new Float32Array(e),t,n)}},Hr=new br,Ur=new L,Wr=new L,Gr=class{constructor(e=new L,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t===void 0?Hr.setFromPoints(e).getCenter(n):n.copy(t);let r=0;for(let t=0,i=e.length;t<i;t++)r=Math.max(r,n.distanceToSquared(e[t]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius*=e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Ur.subVectors(e,this.center);let t=Ur.lengthSq();if(t>this.radius*this.radius){let e=Math.sqrt(t),n=(e-this.radius)*.5;this.center.addScaledVector(Ur,n/e),this.radius+=n}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Wr.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Ur.copy(e.center).add(Wr)),this.expandByPoint(Ur.copy(e.center).sub(Wr))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},Kr=0,qr=new Sn,Jr=new Yn,Yr=new L,Xr=new br,Zr=new br,Qr=new L,$r=class e extends Rt{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Kr++}),this.uuid=Ht(),this.name=``,this.type=`BufferGeometry`,this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return this.index=Array.isArray(e)?new(Et(e)?Br:zr)(e,1):e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let t=new en().getNormalMatrix(e);n.applyNormalMatrix(t),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return qr.makeRotationFromQuaternion(e),this.applyMatrix4(qr),this}rotateX(e){return qr.makeRotationX(e),this.applyMatrix4(qr),this}rotateY(e){return qr.makeRotationY(e),this.applyMatrix4(qr),this}rotateZ(e){return qr.makeRotationZ(e),this.applyMatrix4(qr),this}translate(e,t,n){return qr.makeTranslation(e,t,n),this.applyMatrix4(qr),this}scale(e,t,n){return qr.makeScale(e,t,n),this.applyMatrix4(qr),this}lookAt(e){return Jr.lookAt(e),Jr.updateMatrix(),this.applyMatrix4(Jr.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Yr).negate(),this.translate(Yr.x,Yr.y,Yr.z),this}setFromPoints(e){let t=this.getAttribute(`position`);if(t===void 0){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}this.setAttribute(`position`,new Vr(t,3))}else{let n=Math.min(e.length,t.count);for(let r=0;r<n;r++){let n=e[r];t.setXYZ(r,n.x,n.y,n.z||0)}e.length>t.count&&Nt(`BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.`),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new br);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)Pt(`BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.`,this),this.boundingBox.set(new L(-1/0,-1/0,-1/0),new L(1/0,1/0,1/0));else{if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];Xr.setFromBufferAttribute(n),this.morphTargetsRelative?(Qr.addVectors(this.boundingBox.min,Xr.min),this.boundingBox.expandByPoint(Qr),Qr.addVectors(this.boundingBox.max,Xr.max),this.boundingBox.expandByPoint(Qr)):(this.boundingBox.expandByPoint(Xr.min),this.boundingBox.expandByPoint(Xr.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Pt(`BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.`,this)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Gr);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)Pt(`BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.`,this),this.boundingSphere.set(new L,1/0);else if(e){let n=this.boundingSphere.center;if(Xr.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];Zr.setFromBufferAttribute(n),this.morphTargetsRelative?(Qr.addVectors(Xr.min,Zr.min),Xr.expandByPoint(Qr),Qr.addVectors(Xr.max,Zr.max),Xr.expandByPoint(Qr)):(Xr.expandByPoint(Zr.min),Xr.expandByPoint(Zr.max))}Xr.getCenter(n);let r=0;for(let t=0,i=e.count;t<i;t++)Qr.fromBufferAttribute(e,t),r=Math.max(r,n.distanceToSquared(Qr));if(t)for(let i=0,a=t.length;i<a;i++){let a=t[i],o=this.morphTargetsRelative;for(let t=0,i=a.count;t<i;t++)Qr.fromBufferAttribute(a,t),o&&(Yr.fromBufferAttribute(e,t),Qr.add(Yr)),r=Math.max(r,n.distanceToSquared(Qr))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&Pt(`BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.`,this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){Pt(`BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)`);return}let n=t.position,r=t.normal,i=t.uv,a=this.getAttribute(`tangent`);(a===void 0||a.count!==n.count)&&(a=new Rr(new Float32Array(4*n.count),4),this.setAttribute(`tangent`,a));let o=[],s=[],c=new Uint8Array(n.count);for(let e=0;e<n.count;e++)o[e]=new L,s[e]=new L;let l=new L,u=new L,d=new L,f=new Xt,p=new Xt,m=new Xt,h=new L,g=new L;function _(e,t,r){c[e]=c[t]=c[r]=1,l.fromBufferAttribute(n,e),u.fromBufferAttribute(n,t),d.fromBufferAttribute(n,r),f.fromBufferAttribute(i,e),p.fromBufferAttribute(i,t),m.fromBufferAttribute(i,r),u.sub(l),d.sub(l),p.sub(f),m.sub(f);let a=1/(p.x*m.y-m.x*p.y);isFinite(a)&&(h.copy(u).multiplyScalar(m.y).addScaledVector(d,-p.y).multiplyScalar(a),g.copy(d).multiplyScalar(p.x).addScaledVector(u,-m.x).multiplyScalar(a),o[e].add(h),o[t].add(h),o[r].add(h),s[e].add(g),s[t].add(g),s[r].add(g))}let v=this.groups;v.length===0&&(v=[{start:0,count:e.count}]);for(let t=0,n=v.length;t<n;++t){let n=v[t],r=n.start,i=n.count;for(let t=r,n=r+i;t<n;t+=3)_(e.getX(t+0),e.getX(t+1),e.getX(t+2))}let y=new L,b=new L,x=new L,S=new L;function C(e){x.fromBufferAttribute(r,e),S.copy(x);let t=o[e];y.copy(t),y.sub(x.multiplyScalar(x.dot(t))).normalize(),b.crossVectors(S,t);let n=b.dot(s[e])<0?-1:1;a.setXYZW(e,y.x,y.y,y.z,n)}for(let e=0,t=n.count;e<t;++e)c[e]&&C(e);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute(`position`);if(t!==void 0){let n=this.getAttribute(`normal`);if(n===void 0||n.count!==t.count)n=new Rr(new Float32Array(t.count*3),3),this.setAttribute(`normal`,n);else for(let e=0,t=n.count;e<t;e++)n.setXYZ(e,0,0,0);let r=new L,i=new L,a=new L,o=new L,s=new L,c=new L,l=new L,u=new L;if(e)for(let d=0,f=e.count;d<f;d+=3){let f=e.getX(d+0),p=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,f),i.fromBufferAttribute(t,p),a.fromBufferAttribute(t,m),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),o.fromBufferAttribute(n,f),s.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),o.add(l),s.add(l),c.add(l),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(p,s.x,s.y,s.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let e=0,o=t.count;e<o;e+=3)r.fromBufferAttribute(t,e+0),i.fromBufferAttribute(t,e+1),a.fromBufferAttribute(t,e+2),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),n.setXYZ(e+0,l.x,l.y,l.z),n.setXYZ(e+1,l.x,l.y,l.z),n.setXYZ(e+2,l.x,l.y,l.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Qr.fromBufferAttribute(e,t),Qr.normalize(),e.setXYZ(t,Qr.x,Qr.y,Qr.z)}toNonIndexed(){function t(e,t){let n=e.array,r=e.itemSize,i=e.normalized,a=new n.constructor(t.length*r),o=0,s=0;for(let i=0,c=t.length;i<c;i++){o=e.isInterleavedBufferAttribute?t[i]*e.data.stride+e.offset:t[i]*r;for(let e=0;e<r;e++)a[s++]=n[o++]}return new Rr(a,r,i)}if(this.index===null)return Nt(`BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.`),this;let n=new e,r=this.index.array,i=this.attributes;for(let e in i){let a=t(i[e],r);n.setAttribute(e,a)}let a=this.morphAttributes;for(let e in a){let i=[],o=a[e];for(let e=0,n=o.length;e<n;e++){let n=t(o[e],r);i.push(n)}n.morphAttributes[e]=i}n.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let e=0,t=o.length;e<t;e++){let t=o[e];n.addGroup(t.start,t.count,t.materialIndex)}return n}toJSON(){let e={metadata:{version:4.7,type:`BufferGeometry`,generator:`BufferGeometry.toJSON`}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?`BufferGeometry`:this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let t=this.parameters;for(let n in t)t[n]!==void 0&&(e[n]=t[n]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let t in n){let r=n[t];e.data.attributes[t]=r.toJSON(e.data)}let r={},i=!1;for(let t in this.morphAttributes){let n=this.morphAttributes[t],a=[];for(let t=0,r=n.length;t<r;t++){let r=n[t];a.push(r.toJSON(e.data))}a.length>0&&(r[t]=a,i=!0)}i&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let r=e.attributes;for(let e in r){let n=r[e];this.setAttribute(e,n.clone(t))}let i=e.morphAttributes;for(let e in i){let n=[],r=i[e];for(let e=0,i=r.length;e<i;e++)n.push(r[e].clone(t));this.morphAttributes[e]=n}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let e=0,t=a.length;e<t;e++){let t=a[e];this.addGroup(t.start,t.count,t.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let s=e.boundingSphere;return s!==null&&(this.boundingSphere=s.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:`dispose`})}},ei=new L,ti=new L,ni=new en,ri=class{constructor(e=new L(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=ei.subVectors(n,t).cross(ti.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let r=e.delta(ei),i=this.normal.dot(r);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/i;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(r,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||ni.getNormalMatrix(e),r=this.coplanarPoint(ei).applyMatrix4(e),i=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(i),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},ii=0,ai=class extends Rt{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:ii++}),this.uuid=Ht(),this.name=``,this.type=`Material`,this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new nr(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Ct,this.stencilZFail=Ct,this.stencilZPass=Ct,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){Nt(`Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?Nt(`Material: '${t}' is not a property of THREE.${this.type}.`):r&&r.isColor?r.set(n):r&&r.isVector2&&n&&n.isVector2||r&&r.isEuler&&n&&n.isEuler||r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:`Material`,generator:`Material.toJSON`}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(e=>e.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}if(t){let t=r(e.textures),i=r(e.images);t.length>0&&(n.textures=t),i.length>0&&(n.images=i)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new nr().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(e=>new ri().fromJSON(e))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(this.vertexColors=typeof e.vertexColors==`number`?e.vertexColors>0:e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let t=e.normalScale;Array.isArray(t)===!1&&(t=[t,t]),this.normalScale=new Xt().fromArray(t)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Xt().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let e=t.length;n=Array(e);for(let r=0;r!==e;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:`dispose`})}set needsUpdate(e){e===!0&&this.version++}},oi=new L,si=new L,ci=new L,li=new L,ui=class{constructor(e=new L,t=new L(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,oi)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=oi.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(oi.copy(this.origin).addScaledVector(this.direction,t),oi.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){si.copy(e).add(t).multiplyScalar(.5),ci.copy(t).sub(e).normalize(),li.copy(this.origin).sub(si);let i=e.distanceTo(t)*.5,a=-this.direction.dot(ci),o=li.dot(this.direction),s=-li.dot(ci),c=li.lengthSq(),l=Math.abs(1-a*a),u,d,f,p;if(l>0){if(u=a*s-o,d=a*o-s,p=i*l,u>=0){if(d>=-p){if(d<=p){let e=1/l;u*=e,d*=e,f=u*(u+a*d+2*o)+d*(a*u+d+2*s)+c}else d=i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d=-i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d<=-p?(u=Math.max(0,-(-a*i+o)),d=u>0?-i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c):d<=p?(u=0,d=Math.min(Math.max(-i,-s),i),f=d*(d+2*s)+c):(u=Math.max(0,-(a*i+o)),d=u>0?i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c)}else d=a>0?-i:i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(si).addScaledVector(ci,d),f}intersectSphere(e,t){if(e.radius<0)return null;oi.subVectors(e.center,this.origin);let n=oi.dot(this.direction),r=oi.dot(oi)-n*n,i=e.radius*e.radius;if(r>i)return null;let a=Math.sqrt(i-r),o=n-a,s=n+a;return s<0?null:o<0?this.at(s,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,i,a,o,s,c=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),l>=0?(i=(e.min.y-d.y)*l,a=(e.max.y-d.y)*l):(i=(e.max.y-d.y)*l,a=(e.min.y-d.y)*l),n>a||i>r||((i>n||isNaN(n))&&(n=i),(a<r||isNaN(r))&&(r=a),u>=0?(o=(e.min.z-d.z)*u,s=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,s=(e.min.z-d.z)*u),n>s||o>r)||((o>n||n!==n)&&(n=o),(s<r||r!==r)&&(r=s),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,oi)!==null}intersectTriangle(e,t,n,r,i){let a=this.origin,o=this.direction,s=o.x,c=o.y,l=o.z,u=e.x-a.x,d=e.y-a.y,f=e.z-a.z,p=t.x-a.x,m=t.y-a.y,h=t.z-a.z,g=n.x-a.x,_=n.y-a.y,v=n.z-a.z,y=Math.abs(s),b=Math.abs(c),x=Math.abs(l),S,C,w,T,E,D,O,k,A,j,M,N;if(y>=b&&y>=x?(w=s,D=u,A=p,N=g,s>=0?(S=c,C=l,T=d,E=f,O=m,k=h,j=_,M=v):(S=l,C=c,T=f,E=d,O=h,k=m,j=v,M=_)):b>=x?(w=c,D=d,A=m,N=_,c>=0?(S=l,C=s,T=f,E=u,O=h,k=p,j=v,M=g):(S=s,C=l,T=u,E=f,O=p,k=h,j=g,M=v)):(w=l,D=f,A=h,N=v,l>=0?(S=s,C=c,T=u,E=d,O=p,k=m,j=g,M=_):(S=c,C=s,T=d,E=u,O=m,k=p,j=_,M=g)),w===0)return null;let ee=S/w,te=C/w,ne=1/w,P=T-ee*D,re=E-te*D,ie=O-ee*A,ae=k-te*A,oe=j-ee*N,se=M-te*N,ce=oe*ae-se*ie,le=P*se-re*oe,ue=ie*re-ae*P;if(r){if(ce<0||le<0||ue<0)return null}else if((ce<0||le<0||ue<0)&&(ce>0||le>0||ue>0))return null;let de=ce+le+ue;if(de===0)return null;let fe=ne*(ce*D+le*A+ue*N);return(de>0?fe<0:fe>0)?null:this.at(fe/de,i)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},z=class extends ai{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type=`MeshBasicMaterial`,this.color=new nr(0xffffff),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Mn,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},di=new Sn,fi=new ui,pi=new Gr,mi=new L,hi=new L,gi=new L,_i=new L,vi=new L,yi=new L,bi=new L,xi=new L,B=class extends Yn{constructor(e=new $r,t=new z){super(),this.isMesh=!0,this.type=`Mesh`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}getVertexPosition(e,t){let n=this.geometry,r=n.attributes.position,i=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(r,e);let o=this.morphTargetInfluences;if(i&&o){yi.set(0,0,0);for(let n=0,r=i.length;n<r;n++){let r=o[n],s=i[n];r!==0&&(vi.fromBufferAttribute(s,e),a?yi.addScaledVector(vi,r):yi.addScaledVector(vi.sub(t),r))}t.add(yi)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.material,i=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),pi.copy(n.boundingSphere),pi.applyMatrix4(i),fi.copy(e.ray).recast(e.near),pi.containsPoint(fi.origin)===!1&&(fi.intersectSphere(pi,mi)===null||fi.origin.distanceToSquared(mi)>(e.far-e.near)**2)||(di.copy(i).invert(),fi.copy(e.ray).applyMatrix4(di),(n.boundingBox===null||fi.intersectsBox(n.boundingBox)!==!1)&&this._computeIntersections(e,t,fi)))}_computeIntersections(e,t,n){let r,i=this.geometry,a=this.material,o=i.index,s=i.attributes.position,c=i.attributes.uv,l=i.attributes.uv1,u=i.attributes.normal,d=i.groups,f=i.drawRange;if(o!==null){if(Array.isArray(a))for(let i=0,s=d.length;i<s;i++){let s=d[i],p=a[s.materialIndex],m=Math.max(s.start,f.start),h=Math.min(o.count,Math.min(s.start+s.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=o.getX(i),d=o.getX(i+1),f=o.getX(i+2);r=Ci(this,p,e,n,c,l,u,a,d,f),r&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=s.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),s=Math.min(o.count,f.start+f.count);for(let d=i,f=s;d<f;d+=3){let i=o.getX(d),s=o.getX(d+1),f=o.getX(d+2);r=Ci(this,a,e,n,c,l,u,i,s,f),r&&(r.faceIndex=Math.floor(d/3),t.push(r))}}}else if(s!==void 0){if(Array.isArray(a))for(let i=0,o=d.length;i<o;i++){let o=d[i],p=a[o.materialIndex],m=Math.max(o.start,f.start),h=Math.min(s.count,Math.min(o.start+o.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=i,s=i+1,d=i+2;r=Ci(this,p,e,n,c,l,u,a,s,d),r&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=o.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),o=Math.min(s.count,f.start+f.count);for(let s=i,d=o;s<d;s+=3){let i=s,o=s+1,d=s+2;r=Ci(this,a,e,n,c,l,u,i,o,d),r&&(r.faceIndex=Math.floor(s/3),t.push(r))}}}}};function Si(e,t,n,r,i,a,o,s){let c;if(c=t.side===1?r.intersectTriangle(o,a,i,!0,s):r.intersectTriangle(i,a,o,t.side===0,s),c===null)return null;xi.copy(s),xi.applyMatrix4(e.matrixWorld);let l=n.ray.origin.distanceTo(xi);return l<n.near||l>n.far?null:{distance:l,point:xi.clone(),object:e}}function Ci(e,t,n,r,i,a,o,s,c,l){e.getVertexPosition(s,hi),e.getVertexPosition(c,gi),e.getVertexPosition(l,_i);let u=Si(e,t,n,r,hi,gi,_i,bi);if(u){let e=new L;yr.getBarycoord(bi,hi,gi,_i,e),i&&(u.uv=yr.getInterpolatedAttribute(i,s,c,l,e,new Xt)),a&&(u.uv1=yr.getInterpolatedAttribute(a,s,c,l,e,new Xt)),o&&(u.normal=yr.getInterpolatedAttribute(o,s,c,l,e,new L),u.normal.dot(r.direction)>0&&u.normal.multiplyScalar(-1));let t={a:s,b:c,c:l,normal:new L,materialIndex:0};yr.getNormal(hi,gi,_i,t.normal),u.face=t,u.barycoord=e}return u}var wi=class extends gn{constructor(e=null,t=1,n=1,r,i,a,o,s,c=P,l=P,u,d){super(null,a,o,s,c,l,r,i,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Ti=new Gr,Ei=new Xt(.5,.5),Di=new L,Oi=class{constructor(e=new ri,t=new ri,n=new ri,r=new ri,i=new ri,a=new ri){this.planes=[e,t,n,r,i,a]}set(e,t,n,r,i,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(i),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=Tt,n=!1){let r=this.planes,i=e.elements,a=i[0],o=i[1],s=i[2],c=i[3],l=i[4],u=i[5],d=i[6],f=i[7],p=i[8],m=i[9],h=i[10],g=i[11],_=i[12],v=i[13],y=i[14],b=i[15];if(r[0].setComponents(c-a,f-l,g-p,b-_).normalize(),r[1].setComponents(c+a,f+l,g+p,b+_).normalize(),r[2].setComponents(c+o,f+u,g+m,b+v).normalize(),r[3].setComponents(c-o,f-u,g-m,b-v).normalize(),n)r[4].setComponents(s,d,h,y).normalize(),r[5].setComponents(c-s,f-d,g-h,b-y).normalize();else if(r[4].setComponents(c-s,f-d,g-h,b-y).normalize(),t===2e3)r[5].setComponents(c+s,f+d,g+h,b+y).normalize();else if(t===2001)r[5].setComponents(s,d,h,y).normalize();else throw Error(`THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: `+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Ti.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Ti.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Ti)}intersectsSprite(e){return Ti.center.set(0,0,0),Ti.radius=.7071067811865476+Ei.distanceTo(e.center),Ti.applyMatrix4(e.matrixWorld),this.intersectsSphere(Ti)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let e=0;e<6;e++)if(t[e].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(Di.x=r.normal.x>0?e.max.x:e.min.x,Di.y=r.normal.y>0?e.max.y:e.min.y,Di.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(Di)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},ki=new Sn,Ai=class e{constructor(){this.coordinateSystem=Tt,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let e=0;e<t.length;e++){let r=t[e];ki.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[e]===void 0&&(n[e]=new Oi),n[e].setFromProjectionMatrix(ki,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let r=0;r<e._count;r++)t[r]===void 0&&(t[r]=new Oi),t[r].copy(n[r]);return this._count=e._count,this}clone(){return new e().copy(this)}},ji=class extends ai{constructor(e){super(),this.isLineBasicMaterial=!0,this.type=`LineBasicMaterial`,this.color=new nr(0xffffff),this.map=null,this.linewidth=1,this.linecap=`round`,this.linejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},Mi=new L,Ni=new L,Pi=new Sn,Fi=new ui,Ii=new Gr,Li=new L,Ri=new L,zi=class extends Yn{constructor(e=new $r,t=new ji){super(),this.isLine=!0,this.type=`Line`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let e=1,r=t.count;e<r;e++)Mi.fromBufferAttribute(t,e-1),Ni.fromBufferAttribute(t,e),n[e]=n[e-1],n[e]+=Mi.distanceTo(Ni);e.setAttribute(`lineDistance`,new Vr(n,1))}else Nt(`Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.`);return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Ii.copy(n.boundingSphere),Ii.applyMatrix4(r),Ii.radius+=i,e.ray.intersectsSphere(Ii)===!1)return;Pi.copy(r).invert(),Fi.copy(e.ray).applyMatrix4(Pi);let o=i/((this.scale.x+this.scale.y+this.scale.z)/3),s=o*o,c=this.isLineSegments?2:1,l=n.index,u=n.attributes.position;if(l!==null){let n=Math.max(0,a.start),r=Math.min(l.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=l.getX(i),r=l.getX(i+1),a=Bi(this,e,Fi,s,n,r,i);a&&t.push(a)}if(this.isLineLoop){let i=l.getX(r-1),a=l.getX(n),o=Bi(this,e,Fi,s,i,a,r-1);o&&t.push(o)}}else{let n=Math.max(0,a.start),r=Math.min(u.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=Bi(this,e,Fi,s,i,i+1,i);n&&t.push(n)}if(this.isLineLoop){let i=Bi(this,e,Fi,s,r-1,n,r-1);i&&t.push(i)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function Bi(e,t,n,r,i,a,o){let s=e.geometry.attributes.position;if(Mi.fromBufferAttribute(s,i),Ni.fromBufferAttribute(s,a),n.distanceSqToSegment(Mi,Ni,Li,Ri)>r)return;Li.applyMatrix4(e.matrixWorld);let c=t.ray.origin.distanceTo(Li);if(!(c<t.near||c>t.far))return{distance:c,point:Ri.clone().applyMatrix4(e.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:e}}var Vi=class extends gn{constructor(e=[],t=301,n,r,i,a,o,s,c,l){super(e,t,n,r,i,a,o,s,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Hi=class extends gn{constructor(e,t,n,r,i,a,o,s,c){super(e,t,n,r,i,a,o,s,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},Ui=class extends gn{constructor(e,t,n=pe,r,i,a,o=P,s=P,c,l=we,u=1){if(l!==1026&&l!==1027)throw Error(`THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat`);super({width:e,height:t,depth:u},r,i,a,o,s,l,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new fn(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},Wi=class extends Ui{constructor(e,t=pe,n=301,r,i,a=P,o=P,s,c=we){let l={width:e,height:e,depth:1},u=[l,l,l,l,l,l];super(e,e,t,n,r,i,a,o,s,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},Gi=class extends gn{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},V=class e extends $r{constructor(e=1,t=1,n=1,r=1,i=1,a=1){super(),this.type=`BoxGeometry`,this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:i,depthSegments:a};let o=this;r=Math.floor(r),i=Math.floor(i),a=Math.floor(a);let s=[],c=[],l=[],u=[],d=0,f=0;p(`z`,`y`,`x`,-1,-1,n,t,e,a,i,0),p(`z`,`y`,`x`,1,-1,n,t,-e,a,i,1),p(`x`,`z`,`y`,1,1,e,n,t,r,a,2),p(`x`,`z`,`y`,1,-1,e,n,-t,r,a,3),p(`x`,`y`,`z`,1,-1,e,t,n,r,i,4),p(`x`,`y`,`z`,-1,-1,e,t,-n,r,i,5),this.setIndex(s),this.setAttribute(`position`,new Vr(c,3)),this.setAttribute(`normal`,new Vr(l,3)),this.setAttribute(`uv`,new Vr(u,2));function p(e,t,n,r,i,a,p,m,h,g,_){let v=a/h,y=p/g,b=a/2,x=p/2,S=m/2,C=h+1,w=g+1,T=0,E=0,D=new L;for(let a=0;a<w;a++){let o=a*y-x;for(let s=0;s<C;s++)D[e]=(s*v-b)*r,D[t]=o*i,D[n]=S,c.push(D.x,D.y,D.z),D[e]=0,D[t]=0,D[n]=m>0?1:-1,l.push(D.x,D.y,D.z),u.push(s/h),u.push(1-a/g),T+=1}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=d+t+C*e,r=d+t+C*(e+1),i=d+(t+1)+C*(e+1),a=d+(t+1)+C*e;s.push(n,r,a),s.push(r,i,a),E+=6}o.addGroup(f,E,_),f+=E,d+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},Ki=class e extends $r{constructor(e=1,t=32,n=0,r=Math.PI*2){super(),this.type=`CircleGeometry`,this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:r},t=Math.max(3,t);let i=[],a=[],o=[],s=[],c=new L,l=new Xt;a.push(0,0,0),o.push(0,0,1),s.push(.5,.5);for(let i=0,u=3;i<=t;i++,u+=3){let d=n+i/t*r;c.x=e*Math.cos(d),c.y=e*Math.sin(d),a.push(c.x,c.y,c.z),o.push(0,0,1),l.x=(a[u]/e+1)/2,l.y=(a[u+1]/e+1)/2,s.push(l.x,l.y)}for(let e=1;e<=t;e++)i.push(e,e+1,0);this.setIndex(i),this.setAttribute(`position`,new Vr(a,3)),this.setAttribute(`normal`,new Vr(o,3)),this.setAttribute(`uv`,new Vr(s,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.segments,t.thetaStart,t.thetaLength)}},H=class e extends $r{constructor(e=1,t=1,n=1,r=32,i=1,a=!1,o=0,s=Math.PI*2){super(),this.type=`CylinderGeometry`,this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:r,heightSegments:i,openEnded:a,thetaStart:o,thetaLength:s};let c=this;r=Math.floor(r),i=Math.floor(i);let l=[],u=[],d=[],f=[],p=0,m=[],h=n/2,g=0;_(),a===!1&&(e>0&&v(!0),t>0&&v(!1)),this.setIndex(l),this.setAttribute(`position`,new Vr(u,3)),this.setAttribute(`normal`,new Vr(d,3)),this.setAttribute(`uv`,new Vr(f,2));function _(){let a=new L,_=new L,v=0,y=(t-e)/n;for(let c=0;c<=i;c++){let l=[],g=c/i,v=g*(t-e)+e;for(let e=0;e<=r;e++){let t=e/r,i=t*s+o,c=Math.sin(i),m=Math.cos(i);_.x=v*c,_.y=-g*n+h,_.z=v*m,u.push(_.x,_.y,_.z),a.set(c,y,m).normalize(),d.push(a.x,a.y,a.z),f.push(t,1-g),l.push(p++)}m.push(l)}for(let n=0;n<r;n++)for(let r=0;r<i;r++){let a=m[r][n],o=m[r+1][n],s=m[r+1][n+1],c=m[r][n+1];(e>0||r!==0)&&(l.push(a,o,c),v+=3),(t>0||r!==i-1)&&(l.push(o,s,c),v+=3)}c.addGroup(g,v,0),g+=v}function v(n){let i=p,a=new Xt,m=new L,_=0,v=n===!0?e:t,y=n===!0?1:-1;for(let e=1;e<=r;e++)u.push(0,h*y,0),d.push(0,y,0),f.push(.5,.5),p++;let b=p;for(let e=0;e<=r;e++){let t=e/r*s+o,n=Math.cos(t),i=Math.sin(t);m.x=v*i,m.y=h*y,m.z=v*n,u.push(m.x,m.y,m.z),d.push(0,y,0),a.x=n*.5+.5,a.y=i*.5*y+.5,f.push(a.x,a.y),p++}for(let e=0;e<r;e++){let t=i+e,r=b+e;n===!0?l.push(r,r+1,t):l.push(r+1,r,t),_+=3}c.addGroup(g,_,n===!0?1:2),g+=_}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},qi=class e extends H{constructor(e=1,t=1,n=32,r=1,i=!1,a=0,o=Math.PI*2){super(0,e,t,n,r,i,a,o),this.type=`ConeGeometry`,this.parameters={radius:e,height:t,radialSegments:n,heightSegments:r,openEnded:i,thetaStart:a,thetaLength:o}}static fromJSON(t){return new e(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Ji=class e extends $r{constructor(e=[],t=[],n=1,r=0){super(),this.type=`PolyhedronGeometry`,this.parameters={vertices:e,indices:t,radius:n,detail:r};let i=[],a=[];o(r),c(n),l(),this.setAttribute(`position`,new Vr(i,3)),this.setAttribute(`normal`,new Vr(i.slice(),3)),this.setAttribute(`uv`,new Vr(a,2)),r===0?this.computeVertexNormals():this.normalizeNormals();function o(e){let n=new L,r=new L,i=new L;for(let a=0;a<t.length;a+=3)f(t[a+0],n),f(t[a+1],r),f(t[a+2],i),s(n,r,i,e)}function s(e,t,n,r){let i=r+1,a=[];for(let r=0;r<=i;r++){a[r]=[];let o=e.clone().lerp(n,r/i),s=t.clone().lerp(n,r/i),c=i-r;for(let e=0;e<=c;e++)e===0&&r===i?a[r][e]=o:a[r][e]=o.clone().lerp(s,e/c)}for(let e=0;e<i;e++)for(let t=0;t<2*(i-e)-1;t++){let n=Math.floor(t/2);t%2==0?(d(a[e][n+1]),d(a[e+1][n]),d(a[e][n])):(d(a[e][n+1]),d(a[e+1][n+1]),d(a[e+1][n]))}}function c(e){let t=new L;for(let n=0;n<i.length;n+=3)t.x=i[n+0],t.y=i[n+1],t.z=i[n+2],t.normalize().multiplyScalar(e),i[n+0]=t.x,i[n+1]=t.y,i[n+2]=t.z}function l(){let e=new L;for(let t=0;t<i.length;t+=3){e.x=i[t+0],e.y=i[t+1],e.z=i[t+2];let n=h(e)/2/Math.PI+.5,r=g(e)/Math.PI+.5;a.push(n,1-r)}p(),u()}function u(){for(let e=0;e<a.length;e+=6){let t=a[e+0],n=a[e+2],r=a[e+4];Math.max(t,n,r)>.9&&Math.min(t,n,r)<.1&&(t<.2&&(a[e+0]+=1),n<.2&&(a[e+2]+=1),r<.2&&(a[e+4]+=1))}}function d(e){i.push(e.x,e.y,e.z)}function f(t,n){let r=t*3;n.x=e[r+0],n.y=e[r+1],n.z=e[r+2]}function p(){let e=new L,t=new L,n=new L,r=new L,o=new Xt,s=new Xt,c=new Xt;for(let l=0,u=0;l<i.length;l+=9,u+=6){e.set(i[l+0],i[l+1],i[l+2]),t.set(i[l+3],i[l+4],i[l+5]),n.set(i[l+6],i[l+7],i[l+8]),o.set(a[u+0],a[u+1]),s.set(a[u+2],a[u+3]),c.set(a[u+4],a[u+5]),r.copy(e).add(t).add(n).divideScalar(3);let d=h(r);m(o,u+0,e,d),m(s,u+2,t,d),m(c,u+4,n,d)}}function m(e,t,n,r){r<0&&e.x===1&&(a[t]=e.x-1),n.x===0&&n.z===0&&(a[t]=r/2/Math.PI+.5)}function h(e){return Math.atan2(e.z,-e.x)}function g(e){return Math.atan2(-e.y,Math.sqrt(e.x*e.x+e.z*e.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.vertices,t.indices,t.radius,t.detail)}},Yi=class e extends Ji{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,r=1/n,i=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-r,-n,0,-r,n,0,r,-n,0,r,n,-r,-n,0,-r,n,0,r,-n,0,r,n,0,-n,0,-r,n,0,-r,-n,0,r,n,0,r];super(i,[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9],e,t),this.type=`DodecahedronGeometry`,this.parameters={radius:e,detail:t}}static fromJSON(t){return new e(t.radius,t.detail)}},Xi=class e extends Ji{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,r=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1];super(r,[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1],e,t),this.type=`IcosahedronGeometry`,this.parameters={radius:e,detail:t}}static fromJSON(t){return new e(t.radius,t.detail)}},Zi=class e extends Ji{constructor(e=1,t=0){super([1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2],e,t),this.type=`OctahedronGeometry`,this.parameters={radius:e,detail:t}}static fromJSON(t){return new e(t.radius,t.detail)}},Qi=class e extends $r{constructor(e=1,t=1,n=1,r=1){super(),this.type=`PlaneGeometry`,this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let i=e/2,a=t/2,o=Math.floor(n),s=Math.floor(r),c=o+1,l=s+1,u=e/o,d=t/s,f=[],p=[],m=[],h=[];for(let e=0;e<l;e++){let t=e*d-a;for(let n=0;n<c;n++){let r=n*u-i;p.push(r,-t,0),m.push(0,0,1),h.push(n/o),h.push(1-e/s)}}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=t+c*e,r=t+c*(e+1),i=t+1+c*(e+1),a=t+1+c*e;f.push(n,r,a),f.push(r,i,a)}this.setIndex(f),this.setAttribute(`position`,new Vr(p,3)),this.setAttribute(`normal`,new Vr(m,3)),this.setAttribute(`uv`,new Vr(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.widthSegments,t.heightSegments)}},$i=class e extends $r{constructor(e=.5,t=1,n=32,r=1,i=0,a=Math.PI*2){super(),this.type=`RingGeometry`,this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:r,thetaStart:i,thetaLength:a},n=Math.max(3,n),r=Math.max(1,r);let o=[],s=[],c=[],l=[],u=e,d=(t-e)/r,f=new L,p=new Xt;for(let e=0;e<=r;e++){for(let e=0;e<=n;e++){let r=i+e/n*a;f.x=u*Math.cos(r),f.y=u*Math.sin(r),s.push(f.x,f.y,f.z),c.push(0,0,1),p.x=(f.x/t+1)/2,p.y=(f.y/t+1)/2,l.push(p.x,p.y)}u+=d}for(let e=0;e<r;e++){let t=e*(n+1);for(let e=0;e<n;e++){let r=e+t,i=r,a=r+n+1,s=r+n+2,c=r+1;o.push(i,a,c),o.push(a,s,c)}}this.setIndex(o),this.setAttribute(`position`,new Vr(s,3)),this.setAttribute(`normal`,new Vr(c,3)),this.setAttribute(`uv`,new Vr(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}},ea=class e extends $r{constructor(e=1,t=32,n=16,r=0,i=Math.PI*2,a=0,o=Math.PI){super(),this.type=`SphereGeometry`,this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:i,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let s=Math.min(a+o,Math.PI),c=0,l=[],u=new L,d=new L,f=[],p=[],m=[],h=[];for(let f=0;f<=n;f++){let g=[],_=f/n,v=a+_*o,y=e*Math.cos(v),b=Math.sqrt(e*e-y*y),x=0;f===0&&a===0?x=.5/t:f===n&&s===Math.PI&&(x=-.5/t);for(let e=0;e<=t;e++){let n=e/t,a=r+n*i;u.x=-b*Math.cos(a),u.y=y,u.z=b*Math.sin(a),p.push(u.x,u.y,u.z),d.copy(u).normalize(),m.push(d.x,d.y,d.z),h.push(n+x,1-_),g.push(c++)}l.push(g)}for(let e=0;e<n;e++)for(let r=0;r<t;r++){let t=l[e][r+1],i=l[e][r],o=l[e+1][r],c=l[e+1][r+1];(e!==0||a>0)&&f.push(t,i,c),(e!==n-1||s<Math.PI)&&f.push(i,o,c)}this.setIndex(f),this.setAttribute(`position`,new Vr(p,3)),this.setAttribute(`normal`,new Vr(m,3)),this.setAttribute(`uv`,new Vr(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}},ta=class e extends $r{constructor(e=1,t=.4,n=12,r=48,i=Math.PI*2,a=0,o=Math.PI*2){super(),this.type=`TorusGeometry`,this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:r,arc:i,thetaStart:a,thetaLength:o},n=Math.floor(n),r=Math.floor(r);let s=[],c=[],l=[],u=[],d=new L,f=new L,p=new L;for(let s=0;s<=n;s++){let m=a+s/n*o;for(let a=0;a<=r;a++){let o=a/r*i;f.x=(e+t*Math.cos(m))*Math.cos(o),f.y=(e+t*Math.cos(m))*Math.sin(o),f.z=t*Math.sin(m),c.push(f.x,f.y,f.z),d.x=e*Math.cos(o),d.y=e*Math.sin(o),p.subVectors(f,d).normalize(),l.push(p.x,p.y,p.z),u.push(a/r),u.push(s/n)}}for(let e=1;e<=n;e++)for(let t=1;t<=r;t++){let n=(r+1)*e+t-1,i=(r+1)*(e-1)+t-1,a=(r+1)*(e-1)+t,o=(r+1)*e+t;s.push(n,i,o),s.push(i,a,o)}this.setIndex(s),this.setAttribute(`position`,new Vr(c,3)),this.setAttribute(`normal`,new Vr(l,3)),this.setAttribute(`uv`,new Vr(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}};function na(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];if(ia(i))i.isRenderTargetTexture?(Nt(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone();else if(Array.isArray(i)){if(ia(i[0])){let e=[];for(let t=0,n=i.length;t<n;t++)e[t]=i[t].clone();t[n][r]=e}else t[n][r]=i.slice()}else t[n][r]=i}}return t}function ra(e){let t={};for(let n=0;n<e.length;n++){let r=na(e[n]);for(let e in r)t[e]=r[e]}return t}function ia(e){return e&&(e.isColor||e.isMatrix3||e.isMatrix4||e.isVector2||e.isVector3||e.isVector4||e.isTexture||e.isQuaternion)}function aa(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}function oa(e){let t=e.getRenderTarget();return t===null?e.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:on.workingColorSpace}var sa={clone:na,merge:ra},ca=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,la=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,ua=class extends ai{constructor(e){super(),this.isShaderMaterial=!0,this.type=`ShaderMaterial`,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=ca,this.fragmentShader=la,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=na(e.uniforms),this.uniformsGroups=aa(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?t.uniforms[n]={type:`t`,value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[n]={type:`c`,value:r.getHex()}:r&&r.isVector2?t.uniforms[n]={type:`v2`,value:r.toArray()}:r&&r.isVector3?t.uniforms[n]={type:`v3`,value:r.toArray()}:r&&r.isVector4?t.uniforms[n]={type:`v4`,value:r.toArray()}:r&&r.isMatrix3?t.uniforms[n]={type:`m3`,value:r.toArray()}:r&&r.isMatrix4?t.uniforms[n]={type:`m4`,value:r.toArray()}:t.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let e in this.extensions)this.extensions[e]===!0&&(n[e]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let r=e.uniforms[n];switch(this.uniforms[n]={},r.type){case`t`:this.uniforms[n].value=t[r.value]||null;break;case`c`:this.uniforms[n].value=new nr().setHex(r.value);break;case`v2`:this.uniforms[n].value=new Xt().fromArray(r.value);break;case`v3`:this.uniforms[n].value=new L().fromArray(r.value);break;case`v4`:this.uniforms[n].value=new _n().fromArray(r.value);break;case`m3`:this.uniforms[n].value=new en().fromArray(r.value);break;case`m4`:this.uniforms[n].value=new Sn().fromArray(r.value);break;default:this.uniforms[n].value=r.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let t in e.extensions)this.extensions[t]=e.extensions[t];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},da=class extends ua{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type=`RawShaderMaterial`}},U=class extends ai{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type=`MeshLambertMaterial`,this.color=new nr(0xffffff),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new nr(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new Xt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Mn,this.combine=0,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},fa=class extends ai{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type=`MeshDepthMaterial`,this.depthPacking=vt,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},pa=class extends ai{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type=`MeshDistanceMaterial`,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function ma(e,t){return!e||e.constructor===t?e:typeof t.BYTES_PER_ELEMENT==`number`?new t(e):Array.prototype.slice.call(e)}function ha(e){return e!==void 0&&e.inTangents!==void 0&&e.outTangents!==void 0}var ga=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r===void 0?new t.constructor(n):r,this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],i=t[n-1];e:{t:{let a;n:{r:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<i)break r;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(i=r,r=t[++n],e<r)break t}a=t.length;break n}if(!(e>=i)){let o=t[1];e<o&&(n=2,i=o);for(let a=n-2;;){if(i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(r=i,i=t[--n-1],e>=i)break t}a=n,n=0;break n}break e}for(;n<a;){let r=n+a>>>1;e<t[r]?a=r:n=r+1}if(r=t[n],i=t[n-1],i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,i,r)}return this.interpolate_(n,i,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r;for(let e=0;e!==r;++e)t[e]=n[i+e];return t}interpolate_(){throw Error(`THREE.Interpolant: Call to abstract method.`)}intervalChanged_(){}},_a=class extends ga{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:ht,endingEnd:ht}}intervalChanged_(e,t,n){let r=this.parameterPositions,i=e-2,a=e+1,o=r[i],s=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case gt:i=e,o=2*t-n;break;case _t:i=r.length-2,o=t+r[i]-r[i+1];break;default:i=e,o=n}if(s===void 0)switch(this.getSettings_().endingEnd){case gt:a=e,s=2*n-t;break;case _t:a=1,s=n+r[1]-r[0];break;default:a=e-1,s=t}let c=(n-t)*.5,l=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(s-n),this._offsetPrev=i*l,this._offsetNext=a*l}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(r-t),m=p*p,h=m*p,g=-d*h+2*d*m-d*p,_=(1+d)*h+(-1.5-2*d)*m+(-.5+d)*p+1,v=(-1-f)*h+(1.5+f)*m+.5*p,y=f*h-f*m;for(let e=0;e!==o;++e)i[e]=g*a[l+e]+_*a[c+e]+v*a[s+e]+y*a[u+e];return i}},va=class extends ga{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=(n-t)/(r-t),u=1-l;for(let e=0;e!==o;++e)i[e]=a[c+e]*u+a[s+e]*l;return i}},ya=class extends ga{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},ba=class extends ga{interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this.inTangents,u=this.outTangents;if(!l||!u){let e=(n-t)/(r-t),l=1-e;for(let t=0;t!==o;++t)i[t]=a[c+t]*l+a[s+t]*e;return i}let d=o*2,f=e-1;for(let p=0;p!==o;++p){let o=a[c+p],m=a[s+p],h=f*d+p*2,g=u[h],_=u[h+1],v=e*d+p*2,y=l[v],b=l[v+1],x=Ca(n,t,g,y,r);i[p]=xa(x,o,_,b,m)}return i}};function xa(e,t,n,r,i){let a=1-e;return a*a*a*t+3*a*a*e*n+3*a*e*e*r+e*e*e*i}function Sa(e,t,n,r,i){let a=1-e;return 3*a*a*(n-t)+6*a*e*(r-n)+3*e*e*(i-r)}function Ca(e,t,n,r,i){let a=(e-t)/(i-t);for(let o=0;o<8;o++){let o=xa(a,t,n,r,i)-e;if(Math.abs(o)<1e-10)break;let s=Sa(a,t,n,r,i);if(Math.abs(s)<1e-10)break;a=Math.max(0,Math.min(1,a-o/s))}return a}var wa=class{constructor(e,t,n,r){if(e===void 0)throw Error(`THREE.KeyframeTrack: track name is undefined`);if(t===void 0||t.length===0)throw Error(`THREE.KeyframeTrack: no keyframes in track named `+e);this.name=e,this.times=ma(t,this.TimeBufferType),this.values=ma(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:ma(e.times,Array),values:ma(e.values,Array)};let t=e.getInterpolation();t!==e.DefaultInterpolation&&(n.interpolation=t),ha(e.settings)&&(n.settings={inTangents:ma(e.settings.inTangents,Array),outTangents:ma(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new ya(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new va(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new _a(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new ba(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case dt:t=this.InterpolantFactoryMethodDiscrete;break;case ft:t=this.InterpolantFactoryMethodLinear;break;case pt:t=this.InterpolantFactoryMethodSmooth;break;case mt:t=this.InterpolantFactoryMethodBezier}if(t===void 0){let t=`unsupported interpolation for `+this.ValueTypeName+` keyframe track named `+this.name;if(this.createInterpolant===void 0){if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(t)}return Nt(`KeyframeTrack:`,t),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return dt;case this.InterpolantFactoryMethodLinear:return ft;case this.InterpolantFactoryMethodSmooth:return pt;case this.InterpolantFactoryMethodBezier:return mt}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e;ha(this.settings)&&(Ta(this.settings.inTangents,e),Ta(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e;ha(this.settings)&&(Ea(this.settings.inTangents,e),Ea(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,r=n.length,i=0,a=r-1;for(;i!==r&&n[i]<e;)++i;for(;a!==-1&&n[a]>t;)--a;if(++a,i!==0||a!==r){i>=a&&(a=Math.max(a,1),i=a-1);let e=this.getValueSize();this.times=n.slice(i,a),this.values=this.values.slice(i*e,a*e)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(Pt(`KeyframeTrack: Invalid value size in track.`,this),e=!1);let n=this.times,r=this.values,i=n.length;i===0&&(Pt(`KeyframeTrack: Track is empty.`,this),e=!1);let a=null;for(let t=0;t!==i;t++){let r=n[t];if(typeof r==`number`&&isNaN(r)){Pt(`KeyframeTrack: Time is not a valid number.`,this,t,r),e=!1;break}if(a!==null&&a>r){Pt(`KeyframeTrack: Out of order keys.`,this,t,r,a),e=!1;break}a=r}if(r!==void 0&&Dt(r))for(let t=0,n=r.length;t!==n;++t){let n=r[t];if(isNaN(n)){Pt(`KeyframeTrack: Value is not a valid number.`,this,t,n),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===pt,i=e.length-1,a=1;for(let o=1;o<i;++o){let i=!1,s=e[o];if(s!==e[o+1]&&(o!==1||s!==e[0])){if(r)i=!0;else{let e=o*n,r=e-n,a=e+n;for(let o=0;o!==n;++o){let n=t[e+o];if(n!==t[r+o]||n!==t[a+o]){i=!0;break}}}}if(i){if(o!==a){e[a]=e[o];let r=o*n,i=a*n;for(let e=0;e!==n;++e)t[i+e]=t[r+e]}++a}}if(i>0){e[a]=e[i];for(let e=i*n,r=a*n,o=0;o!==n;++o)t[r+o]=t[e+o];++a}return a===e.length?(this.times=e,this.values=t):(this.times=e.slice(0,a),this.values=t.slice(0,a*n)),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=new this.constructor(this.name,e,t);return n.createInterpolant=this.createInterpolant,ha(this.settings)&&(n.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),n}};function Ta(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]+=t}function Ea(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]*=t}wa.prototype.ValueTypeName=``,wa.prototype.TimeBufferType=Float32Array,wa.prototype.ValueBufferType=Float32Array,wa.prototype.DefaultInterpolation=ft;var Da=class extends wa{constructor(e,t,n){super(e,t,n)}};Da.prototype.ValueTypeName=`bool`,Da.prototype.ValueBufferType=Array,Da.prototype.DefaultInterpolation=dt,Da.prototype.InterpolantFactoryMethodLinear=void 0,Da.prototype.InterpolantFactoryMethodSmooth=void 0;var Oa=class extends wa{constructor(e,t,n,r){super(e,t,n,r)}};Oa.prototype.ValueTypeName=`color`;var ka=class extends wa{constructor(e,t,n,r){super(e,t,n,r)}};ka.prototype.ValueTypeName=`number`;var Aa=class extends ga{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=(n-t)/(r-t),c=e*o;for(let e=c+o;c!==e;c+=4)Zt.slerpFlat(i,0,a,c-o,a,c,s);return i}},ja=class extends wa{constructor(e,t,n,r){super(e,t,n,r)}InterpolantFactoryMethodLinear(e){return new Aa(this.times,this.values,this.getValueSize(),e)}};ja.prototype.ValueTypeName=`quaternion`,ja.prototype.InterpolantFactoryMethodSmooth=void 0;var Ma=class extends wa{constructor(e,t,n){super(e,t,n)}};Ma.prototype.ValueTypeName=`string`,Ma.prototype.ValueBufferType=Array,Ma.prototype.DefaultInterpolation=dt,Ma.prototype.InterpolantFactoryMethodLinear=void 0,Ma.prototype.InterpolantFactoryMethodSmooth=void 0;var Na=class extends wa{constructor(e,t,n,r){super(e,t,n,r)}};Na.prototype.ValueTypeName=`vector`;var Pa=class extends Yn{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type=`Light`,this.color=new nr(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},Fa=class extends Pa{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type=`HemisphereLight`,this.position.copy(Yn.DEFAULT_UP),this.updateMatrix(),this.groundColor=new nr(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},Ia=new Sn,La=new L,Ra=new L,za=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Xt(512,512),this.mapType=ce,this.map=null,this.mapPass=null,this.matrix=new Sn,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Oi,this._frameExtents=new Xt(1,1),this._viewportCount=1,this._viewports=[new _n(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;La.setFromMatrixPosition(e.matrixWorld),t.position.copy(La),Ra.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Ra),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,r){Ia.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(Ia,e.coordinateSystem,e.reversedDepth);let i=this._frameExtents,a=r?r.z/i.x:1,o=r?r.w/i.y:1,s=r?r.x/i.x:0,c=r?r.y/i.y:0;e.coordinateSystem===2001||e.reversedDepth?t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(Ia)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},Ba=new L,Va=new Zt,Ha=new L,Ua=class extends Yn{constructor(){super(),this.isCamera=!0,this.type=`Camera`,this.matrixWorldInverse=new Sn,this.projectionMatrix=new Sn,this.projectionMatrixInverse=new Sn,this.coordinateSystem=Tt,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(Ba,Va,Ha),Ha.x===1&&Ha.y===1&&Ha.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Ba,Va,Ha.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){super.updateWorldMatrix(e,t,n),this.matrixWorld.decompose(Ba,Va,Ha),Ha.x===1&&Ha.y===1&&Ha.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Ba,Va,Ha.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},Wa=new L,Ga=new Xt,Ka=new Xt,qa=class extends Ua{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type=`PerspectiveCamera`,this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Vt*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(Bt*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Vt*2*Math.atan(Math.tan(Bt*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){Wa.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Wa.x,Wa.y).multiplyScalar(-e/Wa.z),Wa.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Wa.x,Wa.y).multiplyScalar(-e/Wa.z)}getViewSize(e,t){return this.getViewBounds(e,Ga,Ka),t.subVectors(Ka,Ga)}setViewOffset(e,t,n,r,i,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(Bt*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,i=-.5*r,a=this.view;if(this.view!==null&&this.view.enabled){let e=a.fullWidth,o=a.fullHeight;i+=a.offsetX*r/e,t-=a.offsetY*n/o,r*=a.width/e,n*=a.height/o}let o=this.filmOffset;o!==0&&(i+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(i,i+r,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},Ja=class extends za{constructor(){super(new qa(90,1,.5,500)),this.isPointLightShadow=!0}},Ya=class extends Pa{constructor(e,t,n=0,r=2){super(e,t),this.isPointLight=!0,this.type=`PointLight`,this.distance=n,this.decay=r,this.shadow=new Ja}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}},Xa=class extends Ua{constructor(e=-1,t=1,n=1,r=-1,i=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type=`OrthographicCamera`,this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=i,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,i,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,i=n-e,a=n+e,o=r+t,s=r-t;if(this.view!==null&&this.view.enabled){let e=(this.right-this.left)/this.view.fullWidth/this.zoom,t=(this.top-this.bottom)/this.view.fullHeight/this.zoom;i+=e*this.view.offsetX,a=i+e*this.view.width,o-=t*this.view.offsetY,s=o-t*this.view.height}this.projectionMatrix.makeOrthographic(i,a,o,s,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Za=class extends za{constructor(){super(new Xa(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Qa=class extends Pa{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type=`DirectionalLight`,this.position.copy(Yn.DEFAULT_UP),this.updateMatrix(),this.target=new Yn,this.shadow=new Za}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}},$a=-90,eo=1,to=class extends Yn{constructor(e,t,n){super(),this.type=`CubeCamera`,this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new qa($a,eo,e,t);r.layers=this.layers,this.add(r);let i=new qa($a,eo,e,t);i.layers=this.layers,this.add(i);let a=new qa($a,eo,e,t);a.layers=this.layers,this.add(a);let o=new qa($a,eo,e,t);o.layers=this.layers,this.add(o);let s=new qa($a,eo,e,t);s.layers=this.layers,this.add(s);let c=new qa($a,eo,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,i,a,o,s]=t;for(let e of t)this.remove(e);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),i.up.set(0,0,-1),i.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),s.up.set(0,1,0),s.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),i.up.set(0,0,1),i.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),s.up.set(0,-1,0),s.lookAt(0,0,-1);else throw Error(`THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: `+e);for(let e of t)this.add(e),e.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[i,a,o,s,c,l]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let m=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let h=!1;h=e.isWebGLRenderer===!0?e.state.buffers.depth.getReversed():e.reversedDepthBuffer,e.setRenderTarget(n,0,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,i),e.setRenderTarget(n,1,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(n,4,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=m,e.setRenderTarget(n,5,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(u,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},no=class extends qa{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}},ro=`\\[\\]\\.:\\/`,io=RegExp(`[\\[\\]\\.:\\/]`,`g`),ao=`[^\\[\\]\\.:\\/]`,oo=`[^`+ro.replace(`\\.`,``)+`]`,so=`((?:WC+[\\/:])*)`.replace(`WC`,ao),co=`(WCOD+)?`.replace(`WCOD`,oo),lo=`(?:\\.(WC+)(?:\\[(.+)\\])?)?`.replace(`WC`,ao),uo=`\\.(WC+)(?:\\[(.+)\\])?`.replace(`WC`,ao),fo=RegExp(`^`+so+co+lo+uo+`$`),po=[`material`,`materials`,`bones`,`map`],mo=class{constructor(e,t,n){let r=n||ho.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,i=n.length;r!==i;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},ho=class e{constructor(t,n,r){this.path=n,this.parsedPath=r||e.parseTrackName(n),this.node=e.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,r){return t&&t.isAnimationObjectGroup?new e.Composite(t,n,r):new e(t,n,r)}static sanitizeNodeName(e){return e.replace(/\s/g,`_`).replace(io,``)}static parseTrackName(e){let t=fo.exec(e);if(t===null)throw Error(`THREE.PropertyBinding: Cannot parse trackName: `+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(`.`);if(r!==void 0&&r!==-1){let e=n.nodeName.substring(r+1);po.indexOf(e)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=e)}if(n.propertyName===null||n.propertyName.length===0)throw Error(`THREE.PropertyBinding: can not parse propertyName from trackName: `+e);return n}static findNode(e,t){if(t===void 0||t===``||t===`.`||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(e){for(let r=0;r<e.length;r++){let i=e[r];if(i.name===t||i.uuid===t)return i;let a=n(i.children);if(a)return a}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let t=this.node,n=this.parsedPath,r=n.objectName,i=n.propertyName,a=n.propertyIndex;if(t||(t=e.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){Nt(`PropertyBinding: No target node found for track: `+this.path+`.`);return}if(r){let e=n.objectIndex;switch(r){case`materials`:if(!t.material){Pt(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.materials){Pt(`PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.`,this);return}t=t.material.materials;break;case`bones`:if(!t.skeleton){Pt(`PropertyBinding: Can not bind to bones as node does not have a skeleton.`,this);return}t=t.skeleton.bones;for(let n=0;n<t.length;n++)if(t[n].name===e){e=n;break}break;case`map`:if(`map`in t){t=t.map;break}if(!t.material){Pt(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.map){Pt(`PropertyBinding: Can not bind to material.map as node.material does not have a map.`,this);return}t=t.material.map;break;default:if(t[r]===void 0){Pt(`PropertyBinding: Can not bind to objectName of node undefined.`,this);return}t=t[r]}if(e!==void 0){if(t[e]===void 0){Pt(`PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.`,this,t);return}t=t[e]}}let o=t[i];if(o===void 0){Pt(`PropertyBinding: Trying to update property for track: `+n.nodeName+`.`+i+` but it wasn't found.`,t);return}let s=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?s=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(s=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(a!==void 0){if(i===`morphTargetInfluences`){if(!t.geometry){Pt(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.`,this);return}if(!t.geometry.morphAttributes){Pt(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.`,this);return}t.morphTargetDictionary[a]!==void 0&&(a=t.morphTargetDictionary[a])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=a}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][s]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};ho.Composite=mo,ho.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},ho.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},ho.prototype.GetterByBindingType=[ho.prototype._getValue_direct,ho.prototype._getValue_array,ho.prototype._getValue_arrayElement,ho.prototype._getValue_toArray],ho.prototype.SetterByBindingTypeAndVersioning=[[ho.prototype._setValue_direct,ho.prototype._setValue_direct_setNeedsUpdate,ho.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[ho.prototype._setValue_array,ho.prototype._setValue_array_setNeedsUpdate,ho.prototype._setValue_array_setMatrixWorldNeedsUpdate],[ho.prototype._setValue_arrayElement,ho.prototype._setValue_arrayElement_setNeedsUpdate,ho.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[ho.prototype._setValue_fromArray,ho.prototype._setValue_fromArray_setNeedsUpdate,ho.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]],class{static{this.prototype.isMatrix2=!0}constructor(e,t,n,r){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,r)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,r){let i=this.elements;return i[0]=e,i[2]=t,i[1]=n,i[3]=r,this}};function go(e,t,n,r){let i=_o(r);switch(n){case xe:return e*t;case Ee:case De:return e*t/i.components*i.byteLength;case Oe:case ke:return e*t*2/i.components*i.byteLength;case Se:return e*t*3/i.components*i.byteLength;case Ce:case Ae:return e*t*4/i.components*i.byteLength;case je:case Me:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case Ne:case Pe:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case Fe:case Le:return Math.max(e,16)*Math.max(t,8)/4;case F:case Ie:return Math.max(e,8)*Math.max(t,8)/2;case I:case Re:case Be:case Ve:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case ze:case He:case Ue:case We:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case Ge:return Math.floor((e+4)/5)*Math.floor((t+3)/4)*16;case Ke:return Math.floor((e+4)/5)*Math.floor((t+4)/5)*16;case qe:return Math.floor((e+5)/6)*Math.floor((t+4)/5)*16;case Je:return Math.floor((e+5)/6)*Math.floor((t+5)/6)*16;case Ye:return Math.floor((e+7)/8)*Math.floor((t+4)/5)*16;case Xe:return Math.floor((e+7)/8)*Math.floor((t+5)/6)*16;case Ze:return Math.floor((e+7)/8)*Math.floor((t+7)/8)*16;case Qe:return Math.floor((e+9)/10)*Math.floor((t+4)/5)*16;case $e:return Math.floor((e+9)/10)*Math.floor((t+5)/6)*16;case et:return Math.floor((e+9)/10)*Math.floor((t+7)/8)*16;case tt:return Math.floor((e+9)/10)*Math.floor((t+9)/10)*16;case nt:return Math.floor((e+11)/12)*Math.floor((t+9)/10)*16;case rt:return Math.floor((e+11)/12)*Math.floor((t+11)/12)*16;case it:case at:case ot:return Math.ceil(e/4)*Math.ceil(t/4)*16;case st:case ct:return Math.ceil(e/4)*Math.ceil(t/4)*8;case lt:case ut:return Math.ceil(e/4)*Math.ceil(t/4)*16}throw Error(`Unable to determine texture byte length for ${n} format.`)}function _o(e){switch(e){case ce:case le:return{byteLength:1,components:1};case de:case ue:case he:return{byteLength:2,components:1};case ge:case _e:return{byteLength:2,components:4};case pe:case fe:case me:return{byteLength:4,components:1};case ye:case be:return{byteLength:4,components:3}}throw Error(`THREE.TextureUtils: Unknown texture type ${e}.`)}typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`register`,{detail:{revision:`187`}})),typeof window<`u`&&(window.__THREE__?Nt(`WARNING: Multiple instances of Three.js being imported.`):window.__THREE__=`187`);function vo(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function yo(e){let t=new WeakMap;function n(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer();e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback();let s;if(r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=t.isFloat16BufferAttribute?e.HALF_FLOAT:e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}function r(t,n,r){let i=n.array,a=n.updateRanges;if(e.bindBuffer(r,t),a.length===0)e.bufferSubData(r,0,i);else{a.sort((e,t)=>e.start-t.start);let t=0;for(let e=1;e<a.length;e++){let n=a[t],r=a[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,a[t]=r)}a.length=t+1;for(let t=0,n=a.length;t<n;t++){let n=a[t];e.bufferSubData(r,n.start*i.BYTES_PER_ELEMENT,i,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()}function i(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)}function a(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))}function o(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let n=t.get(e);(!n||n.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}let a=t.get(e);if(a===void 0)t.set(e,n(e,i));else if(a.version<e.version){if(a.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);r(a.buffer,e,i),a.version=e.version}}return{get:i,remove:a,update:o}}var bo={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,common:`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,lights_physical_pars_fragment:`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,lights_fragment_begin:`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,lightprobes_pars_fragment:`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,distance_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,distance_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`},W={common:{diffuse:{value:new nr(0xffffff)},opacity:{value:1},map:{value:null},mapTransform:{value:new en},alphaMap:{value:null},alphaMapTransform:{value:new en},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new en}},envmap:{envMap:{value:null},envMapRotation:{value:new en},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new en}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new en}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new en},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new en},normalScale:{value:new Xt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new en},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new en}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new en}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new en}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new nr(0xffffff)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new nr(0xffffff)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new en},alphaTest:{value:0},uvTransform:{value:new en}},sprite:{diffuse:{value:new nr(0xffffff)},opacity:{value:1},center:{value:new Xt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new en},alphaMap:{value:null},alphaMapTransform:{value:new en},alphaTest:{value:0}}},xo={basic:{uniforms:ra([W.common,W.specularmap,W.envmap,W.aomap,W.lightmap,W.fog]),vertexShader:bo.meshbasic_vert,fragmentShader:bo.meshbasic_frag},lambert:{uniforms:ra([W.common,W.specularmap,W.envmap,W.aomap,W.lightmap,W.emissivemap,W.bumpmap,W.normalmap,W.displacementmap,W.fog,W.lights,{emissive:{value:new nr(0)},envMapIntensity:{value:1}}]),vertexShader:bo.meshlambert_vert,fragmentShader:bo.meshlambert_frag},phong:{uniforms:ra([W.common,W.specularmap,W.envmap,W.aomap,W.lightmap,W.emissivemap,W.bumpmap,W.normalmap,W.displacementmap,W.fog,W.lights,{emissive:{value:new nr(0)},specular:{value:new nr(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:bo.meshphong_vert,fragmentShader:bo.meshphong_frag},standard:{uniforms:ra([W.common,W.envmap,W.aomap,W.lightmap,W.emissivemap,W.bumpmap,W.normalmap,W.displacementmap,W.roughnessmap,W.metalnessmap,W.fog,W.lights,{emissive:{value:new nr(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:bo.meshphysical_vert,fragmentShader:bo.meshphysical_frag},toon:{uniforms:ra([W.common,W.aomap,W.lightmap,W.emissivemap,W.bumpmap,W.normalmap,W.displacementmap,W.gradientmap,W.fog,W.lights,{emissive:{value:new nr(0)}}]),vertexShader:bo.meshtoon_vert,fragmentShader:bo.meshtoon_frag},matcap:{uniforms:ra([W.common,W.bumpmap,W.normalmap,W.displacementmap,W.fog,{matcap:{value:null}}]),vertexShader:bo.meshmatcap_vert,fragmentShader:bo.meshmatcap_frag},points:{uniforms:ra([W.points,W.fog]),vertexShader:bo.points_vert,fragmentShader:bo.points_frag},dashed:{uniforms:ra([W.common,W.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:bo.linedashed_vert,fragmentShader:bo.linedashed_frag},depth:{uniforms:ra([W.common,W.displacementmap]),vertexShader:bo.depth_vert,fragmentShader:bo.depth_frag},normal:{uniforms:ra([W.common,W.bumpmap,W.normalmap,W.displacementmap,{opacity:{value:1}}]),vertexShader:bo.meshnormal_vert,fragmentShader:bo.meshnormal_frag},sprite:{uniforms:ra([W.sprite,W.fog]),vertexShader:bo.sprite_vert,fragmentShader:bo.sprite_frag},background:{uniforms:{uvTransform:{value:new en},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:bo.background_vert,fragmentShader:bo.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new en}},vertexShader:bo.backgroundCube_vert,fragmentShader:bo.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:bo.cube_vert,fragmentShader:bo.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:bo.equirect_vert,fragmentShader:bo.equirect_frag},distance:{uniforms:ra([W.common,W.displacementmap,{referencePosition:{value:new L},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:bo.distance_vert,fragmentShader:bo.distance_frag},shadow:{uniforms:ra([W.lights,W.fog,{color:{value:new nr(0)},opacity:{value:1}}]),vertexShader:bo.shadow_vert,fragmentShader:bo.shadow_frag}};xo.physical={uniforms:ra([xo.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new en},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new en},clearcoatNormalScale:{value:new Xt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new en},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new en},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new en},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new en},sheen:{value:0},sheenColor:{value:new nr(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new en},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new en},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new en},transmissionSamplerSize:{value:new Xt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new en},attenuationDistance:{value:0},attenuationColor:{value:new nr(0)},specularColor:{value:new nr(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new en},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new en},anisotropyVector:{value:new Xt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new en}}]),vertexShader:bo.meshphysical_vert,fragmentShader:bo.meshphysical_frag};var So={r:0,b:0,g:0},Co=new Sn,wo=new en;wo.set(-1,0,0,0,1,0,0,0,1);function To(e,t,n,r,i,a){let o=new nr(0),s=i===!0?0:1,c,l,u=null,d=0,f=null;function p(e){let n=e.isScene===!0?e.background:null;if(n&&n.isTexture){let r=e.backgroundBlurriness>0;n=t.get(n,r)}return n}function m(t){let r=!1,i=p(t);i===null?g(o,s):i&&i.isColor&&(g(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))}function h(t,n){let i=p(n);i&&i.isCubeTexture?(l===void 0&&(l=new B(new V(1,1,1),new ua({name:`BackgroundCubeMaterial`,uniforms:na(xo.backgroundCube.uniforms),vertexShader:xo.backgroundCube.vertexShader,fragmentShader:xo.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=i,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(Co.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(wo),l.material.toneMapped=on.getTransfer(i.colorSpace)!==St,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new B(new Qi(2,2),new ua({name:`BackgroundMaterial`,uniforms:na(xo.background.uniforms),vertexShader:xo.background.vertexShader,fragmentShader:xo.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=on.getTransfer(i.colorSpace)!==St,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))}function g(t,r){t.getRGB(So,oa(e)),n.buffers.color.setClear(So.r,So.g,So.b,r,a)}function _(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,g(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,g(o,s)},render:m,addToRenderList:h,dispose:_}}function Eo(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=f(null),a=i,o=!1;function s(n,r,i,s,c){let u=!1,f=d(n,s,i,r);a!==f&&(a=f,l(a.object)),u=p(n,s,i,c),u&&m(n,s,i,c),c!==null&&t.update(c,e.ELEMENT_ARRAY_BUFFER),(u||o)&&(o=!1,b(n,r,i,s),c!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(c).buffer))}function c(){return e.createVertexArray()}function l(t){return e.bindVertexArray(t)}function u(t){return e.deleteVertexArray(t)}function d(e,t,n,i){let a=i.wireframe===!0,o=r[t.id];o===void 0&&(o={},r[t.id]=o);let s=e.isInstancedMesh===!0?e.id:0,l=o[s];l===void 0&&(l={},o[s]=l);let u=l[n.id];u===void 0&&(u={},l[n.id]=u);let d=u[a];return d===void 0&&(d=f(c()),u[a]=d),d}function f(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function p(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}function m(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}function h(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function g(e){_(e,0)}function _(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function v(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function y(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function b(n,r,i,a){h();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,d=c.bytesPerElement,f=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.isInterleavedBuffer===!0?t.stride:t.itemSize,p=s.offset;if(t.isInstancedInterleavedBuffer||t.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)_(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,c*d,(p+o/i.locationSize*e)*d,f)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)_(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,o*d,o/i.locationSize*e*d,f)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}v()}function x(){T();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e]}}function S(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e.id]}function C(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)u(i[e].object),delete i[e];delete r[e.id]}}}function w(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)u(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}}function T(){E(),o=!0,a!==i&&(a=i,l(a.object))}function E(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:s,reset:T,resetDefaultState:E,dispose:x,releaseStatesOfGeometry:S,releaseStatesOfObject:w,releaseStatesOfProgram:C,initAttributes:h,enableAttribute:g,disableUnusedAttributes:v}}function Do(e,t,n){let r;this.setMode=function(e){r=e},this.render=function(t,i){e.drawArrays(r,t,i),n.update(i,r,1)},this.renderInstances=function(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))},this.renderMultiDraw=function(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}}function Oo(e,t,n,r){let i;function a(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function o(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)}function s(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))}function c(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let l=n.precision===void 0?`highp`:n.precision,u=c(l);u!==l&&(Nt(`WebGLRenderer:`,l,`not supported, using`,u,`instead.`),l=u);let d=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`),f=n.logarithmicDepthBuffer===!0&&d===!1;n.reversedDepthBuffer===!0&&d===!1&&Nt(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`),n.logarithmicDepthBuffer===!0&&d===!0&&Nt(`WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.`);let p=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),m=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),h=e.getParameter(e.MAX_TEXTURE_SIZE),g=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),_=e.getParameter(e.MAX_VERTEX_ATTRIBS),v=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),y=e.getParameter(e.MAX_VARYING_VECTORS),b=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),x=e.getParameter(e.MAX_SAMPLES),S=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:a,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:s,precision:l,logarithmicDepthBuffer:f,reversedDepthBuffer:d,maxTextures:p,maxVertexTextures:m,maxTextureSize:h,maxCubemapSize:g,maxAttributes:_,maxVertexUniforms:v,maxVaryings:y,maxFragmentUniforms:b,maxSamples:x,samples:S}}function ko(e){let t=this,n=null,r=0,i=!1,a=!1,o=new ri,s=new en,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,u(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=u(e,t,0)},this.setState=function(t,o,s){let d=t.clippingPlanes,f=t.clipIntersection,p=t.clipShadows,m=e.get(t);if(!i||d===null||d.length===0||a&&!p)a?u(null):l();else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=u(d,o,t,s);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(){c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0}function u(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var Ao=class extends yn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new Vi(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new V(5,5,5),i=new ua({name:`CubemapFromEquirect`,uniforms:na(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new B(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=ae),new to(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},jo=256,Mo=3,No=20,Po=256,Fo=16,Io=3,Lo=new L,Ro=new nr,zo=class e{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new to(1,10,null),this._boxMesh=new B(new V(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=Lo}=i,s=this._renderer;this._setSize(a);let c=this._allocateTarget(),l=this._getSourceTarget(!0);t>0&&(l.texture.mipmapsAutoUpdate=!1);let u=s.autoClear,d=s.autoClearColor,f=s.autoClearDepth,p=s.autoClearStencil,m=e.background;s.autoClear=!0,s.autoClearColor=!0,s.autoClearDepth=!0,s.autoClearStencil=!0,m===null&&(e.background=s.getClearColor(Ro));let h=new to(n,r,l);return h.position.copy(o),h.update(s,e),s.autoClear=u,s.autoClearColor=d,s.autoClearDepth=f,s.autoClearStencil=p,e.background=m,t>0&&(l.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Ko(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Go(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(jo,Kt(e))}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?jo:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=Bo(e,!1,!1),n=Math.log2(e)-Mo;for(let r=0;r<=n;r++)t.texture.mipmaps.push({width:e>>r,height:e>>r});return t.texture.name=`PMREM`,t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=Bo(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,n){let r=this._boxMesh,i=this._cubeCamera;r.material=n,i.renderTarget=e,i.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),i.update(this._renderer,r),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===301||e.mapping===302?(this._cubemapMaterial===null&&(this._cubemapMaterial=Ko()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Go()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=Ho(),this._integrationMaterial=Uo());let n=this._cubeSize,r=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let a=this._integrationMaterial.uniforms;a.envMap.value=this._sourceTarget.texture,a.sourceLod.value=Math.log2(n/Fo);for(let o=0;o<=r;o++){let s=e.lodToRoughness(o,r);if(o>r-Io)a.roughness.value=s,this._renderCube(t,o,this._integrationMaterial);else{let e=s>0?Math.log2(n)+.5*Math.log2(6/(Po*s**4))+.5:0;i.roughness.value=s,i.lodBias.value=e,this._renderCube(t,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=Wo());let n=this._blurMaterial,r=n.uniforms,i=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=i.texture,this._renderCube(e,0,n),r.envMap.value=e.texture,this._renderCube(i,0,n)}};function Bo(e,t,n){return new Ao(e,{minFilter:se,generateMipmaps:t,type:he,colorSpace:bt,depthBuffer:n})}function Vo(e,t,n){return new ua({name:e,uniforms:t,vertexShader:bo.cube_vert,fragmentShader:n,side:1,blending:0,depthTest:!1,depthWrite:!1})}function Ho(){return Vo(`PMREMGGXConvolution`,{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Po}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Uo(){return Vo(`PMREMGGXIntegration`,{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Fo}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Wo(){return Vo(`PMREMSphericalGaussianBlur`,{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${No}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function Go(){return Vo(`PMREMEquirectangularToCubemap`,{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function Ko(){return Vo(`PMREMCubemapToCubemap`,{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function qo(e){let t=new WeakMap,n=new WeakMap,r=null;function i(e,t=!1){return e==null?null:t?o(e):a(e)}function a(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n))return s(t.get(n).texture,n.mapping);{let r=n.image;if(r&&r.height>0){let i=new Ao(r.height);return i.fromEquirectangularTexture(e,n),t.set(n,i),n.addEventListener(`dispose`,l),s(i.texture,n.mapping)}return null}}}return n}function o(t){if(t&&t.isTexture&&t.isPMREMTexture!==!0){let i=t.mapping,a=i===303||i===304,o=i===301||i===302;if(a||o){let i=n.get(t),s=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==s)return r===null&&(r=new zo(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let s=t.image;return a&&s&&s.height>0||o&&s&&c(s)?(r===null&&(r=new zo(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,u),i.texture):null}}}return t}function s(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function c(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function l(e){let n=e.target;n.removeEventListener(`dispose`,l);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function u(e){let t=e.target;t.removeEventListener(`dispose`,u);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}function d(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}return{get:i,dispose:d}}function Jo(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&Ft(`WebGLRenderer: `+e+` extension not supported.`),t}}}function Yo(e,t,n,r){let i={},a=new WeakMap,o=new FinalizationRegistry(e=>delete i[e]);function s(e){c(e.target)}function c(e){e.index!==null&&t.remove(e.index);for(let n in e.attributes)t.remove(e.attributes[n]);e.removeEventListener(`dispose`,s),delete i[e.id],o.unregister(e);let c=a.get(e);c&&(t.remove(c),a.delete(e)),r.releaseStatesOfGeometry(e),e.isInstancedBufferGeometry===!0&&delete e._maxInstanceCount,n.memory.geometries--}function l(e,t){return i[t.id]===void 0&&(t.addEventListener(`dispose`,s),i[t.id]=new WeakRef(t),o.register(t,t.id,t),n.memory.geometries++),t}function u(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)}function d(e){let n=e.index,r=e.attributes.position,i=0;if(r===void 0)return;let o=n===null?r.array.length/3-1:n.array.length,s=new(r.count>=65535?Br:zr)(Math.ceil(o/3)*6,1),c=s.array;if(n!==null){let e=n.array;i=n.version;for(let t=0,n=0;t<o;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];c[n++]=r,c[n++]=i,c[n++]=i,c[n++]=a,c[n++]=a,c[n++]=r}}else{i=r.version;for(let e=0,t=0;e<o;e+=3){let n=e+0,r=e+1,i=e+2;c[t++]=n,c[t++]=r,c[t++]=r,c[t++]=i,c[t++]=i,c[t++]=n}}s.version=i;let l=a.get(e);l&&t.remove(l),a.set(e,s)}function f(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&d(e)}else d(e);return a.get(e)}function p(){for(let e in i){let t=i[e].deref();t!==void 0&&c(t)}}return{get:l,update:u,getWireframeAttribute:f,dispose:p}}function Xo(e,t,n){let r,i,a;this.setMode=function(e){r=e},this.setIndex=function(e){i=e.type,a=e.bytesPerElement},this.render=function(t,o){e.drawElements(r,o,i,t*a),n.update(o,r,1)},this.renderInstances=function(t,o,s){s!==0&&(e.drawElementsInstanced(r,o,i,t*a,s),n.update(o,r,s))},this.renderMultiDraw=function(e,a,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,a,0,i,e,0,o);let s=0;for(let e=0;e<o;e++)s+=a[e];n.update(s,r,1)}}function Zo(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};function r(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:Pt(`WebGLInfo: Unknown draw mode:`,r)}}function i(){n.calls=0,n.triangles=0,n.points=0,n.lines=0}return{memory:t,render:n,programs:null,autoReset:!0,reset:i,update:r}}function Qo(e,t,n){let r=new WeakMap,i=new _n;function a(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*u),g=new bn(h,p,m,u);g.type=me,g.needsUpdate=!0;let _=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*_;e===!0&&(i.fromBufferAttribute(r,t),h[d+s+0]=i.x,h[d+s+1]=i.y,h[d+s+2]=i.z,h[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),h[d+s+4]=i.x,h[d+s+5]=i.y,h[d+s+6]=i.z,h[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),h[d+s+8]=i.x,h[d+s+9]=i.y,h[d+s+10]=i.z,h[d+s+11]=u.itemSize===4?i.w:1)}}d={count:u,texture:g,size:new Xt(p,m)},r.set(o,d);function v(){g.dispose(),r.delete(o),o.removeEventListener(`dispose`,v)}o.addEventListener(`dispose`,v)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}return{update:a}}function $o(e,t,n,r,i){let a=new WeakMap;function o(r){let o=i.render.frame,s=r.geometry,l=t.get(r,s);if(a.get(l)!==o&&(t.update(l),a.set(l,o)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,c)===!1&&r.addEventListener(`dispose`,c),a.get(r)!==o&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,o))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==o&&(e.update(),a.set(e,o))}return l}function s(){a=new WeakMap}function c(e){let t=e.target;t.removeEventListener(`dispose`,c),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:o,dispose:s}}var es={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function ts(e,t,n,r,i,a){let o=new yn(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),s=null,c=null,l=null,u=new $r;u.setAttribute(`position`,new Vr([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute(`uv`,new Vr([0,2,0,0,2,0],2));let d=new da({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),f=new B(u,d),p=new Xa(-1,1,1,-1,0,1),m=null,h=null,g=!1,_,v=null,y=[],b=!1;this.setSize=function(e,t){o.setSize(e,t),s!==null&&s.setSize(e,t),c!==null&&c.setSize(e,t);for(let n=0;n<y.length;n++){let r=y[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){y=e,b=y.length>0&&y[0].isRenderPass===!0;let t=o.width,n=o.height;y.length>0&&s===null&&(s=new yn(t,n,{type:he,depthBuffer:!1,stencilBuffer:!1}),c=new yn(t,n,{type:he,depthBuffer:!1,stencilBuffer:!1}));let r=i===!0&&y.some(e=>e.needsDepthTexture===!0);r!==(o.depthTexture!==null)&&(r===!0&&l===null&&(l=new Ui(t,n),a===!0&&(l.format=Te,l.type=ve)),o.dispose(),o.depthTexture=r?l:null,o.resolveDepthBuffer=r,o.storeMultisampledDepthBuffer=r);for(let e=0;e<y.length;e++){let i=y[e];i.setSize&&i.setSize(t,n),r&&i.needsDepthTexture===!0&&i.setDepthTexture&&i.setDepthTexture(l)}},this.begin=function(e,t){if(g||e.toneMapping===0&&y.length===0)return!1;if(v=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return b===!1&&e.setRenderTarget(o),_=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return b},this.end=function(e,t){e.toneMapping=_,g=!0;let n=o,r=s;for(let i=0;i<y.length;i++){let a=y[i];a.enabled!==!1&&(a.render(e,r,n,t),a.needsSwap!==!1&&(n=r,r=r===s?c:s))}if(m!==e.outputColorSpace||h!==e.toneMapping){m=e.outputColorSpace,h=e.toneMapping,d.defines={},on.getTransfer(m)===`srgb`&&(d.defines.SRGB_TRANSFER=``);let t=es[h];t&&(d.defines[t]=``),d.needsUpdate=!0}d.uniforms.tDiffuse.value=n.texture,e.setRenderTarget(v),e.render(f,p),v=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),c!==null&&c.dispose(),u.dispose(),d.dispose()}}var ns=new gn,rs=new Ui(1,1),is=new Wi(1),as=new bn,os=new xn,ss=new Vi,cs=[],ls=[],us=new Float32Array(16),ds=new Float32Array(9),fs=new Float32Array(4);function ps(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=cs[i];if(a===void 0&&(a=new Float32Array(i),cs[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function ms(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function hs(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function gs(e,t){let n=ls[t];n===void 0&&(n=new Int32Array(t),ls[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function _s(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function vs(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(ms(n,t))return;e.uniform2fv(this.addr,t),hs(n,t)}}function ys(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(ms(n,t))return;e.uniform3fv(this.addr,t),hs(n,t)}}function bs(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(ms(n,t))return;e.uniform4fv(this.addr,t),hs(n,t)}}function xs(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(ms(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),hs(n,t)}else{if(ms(n,r))return;fs.set(r),e.uniformMatrix2fv(this.addr,!1,fs),hs(n,r)}}function Ss(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(ms(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),hs(n,t)}else{if(ms(n,r))return;ds.set(r),e.uniformMatrix3fv(this.addr,!1,ds),hs(n,r)}}function Cs(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(ms(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),hs(n,t)}else{if(ms(n,r))return;us.set(r),e.uniformMatrix4fv(this.addr,!1,us),hs(n,r)}}function ws(e,t){let n=this.cache;n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function Ts(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(ms(n,t))return;e.uniform2iv(this.addr,t),hs(n,t)}}function Es(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(ms(n,t))return;e.uniform3iv(this.addr,t),hs(n,t)}}function Ds(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(ms(n,t))return;e.uniform4iv(this.addr,t),hs(n,t)}}function Os(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function ks(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(ms(n,t))return;e.uniform2uiv(this.addr,t),hs(n,t)}}function As(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(ms(n,t))return;e.uniform3uiv(this.addr,t),hs(n,t)}}function js(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(ms(n,t))return;e.uniform4uiv(this.addr,t),hs(n,t)}}function Ms(e){return e.version===0&&(e.compareFunction=519,e.needsUpdate=!0),e}function Ns(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i);let a;a=this.type===e.SAMPLER_2D_SHADOW?Ms(rs):ns,n.setTexture2D(t||a,i)}function Ps(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||os,i)}function Fs(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i);let a;a=this.type===e.SAMPLER_CUBE_SHADOW?Ms(is):ss,n.setTextureCube(t||a,i)}function Is(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||as,i)}function Ls(e){switch(e){case 5126:return _s;case 35664:return vs;case 35665:return ys;case 35666:return bs;case 35674:return xs;case 35675:return Ss;case 35676:return Cs;case 5124:case 35670:return ws;case 35667:case 35671:return Ts;case 35668:case 35672:return Es;case 35669:case 35673:return Ds;case 5125:return Os;case 36294:return ks;case 36295:return As;case 36296:return js;case 35678:case 36198:case 36298:case 36306:case 35682:return Ns;case 35679:case 36299:case 36307:return Ps;case 35680:case 36300:case 36308:case 36293:return Fs;case 36289:case 36303:case 36311:case 36292:return Is}}function Rs(e,t){e.uniform1fv(this.addr,t)}function zs(e,t){let n=ps(t,this.size,2);e.uniform2fv(this.addr,n)}function Bs(e,t){let n=ps(t,this.size,3);e.uniform3fv(this.addr,n)}function Vs(e,t){let n=ps(t,this.size,4);e.uniform4fv(this.addr,n)}function Hs(e,t){let n=ps(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function Us(e,t){let n=ps(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function Ws(e,t){let n=ps(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function Gs(e,t){e.uniform1iv(this.addr,t)}function Ks(e,t){e.uniform2iv(this.addr,t)}function qs(e,t){e.uniform3iv(this.addr,t)}function Js(e,t){e.uniform4iv(this.addr,t)}function Ys(e,t){e.uniform1uiv(this.addr,t)}function Xs(e,t){e.uniform2uiv(this.addr,t)}function Zs(e,t){e.uniform3uiv(this.addr,t)}function Qs(e,t){e.uniform4uiv(this.addr,t)}function $s(e,t,n){let r=this.cache,i=t.length,a=gs(n,i);ms(r,a)||(e.uniform1iv(this.addr,a),hs(r,a));let o;o=this.type===e.SAMPLER_2D_SHADOW?Ms(rs):ns;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function ec(e,t,n){let r=this.cache,i=t.length,a=gs(n,i);ms(r,a)||(e.uniform1iv(this.addr,a),hs(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||os,a[e])}function tc(e,t,n){let r=this.cache,i=t.length,a=gs(n,i);ms(r,a)||(e.uniform1iv(this.addr,a),hs(r,a));let o;o=this.type===e.SAMPLER_CUBE_SHADOW?Ms(is):ss;for(let e=0;e!==i;++e)n.setTextureCube(t[e]||o,a[e])}function nc(e,t,n){let r=this.cache,i=t.length,a=gs(n,i);ms(r,a)||(e.uniform1iv(this.addr,a),hs(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||as,a[e])}function rc(e){switch(e){case 5126:return Rs;case 35664:return zs;case 35665:return Bs;case 35666:return Vs;case 35674:return Hs;case 35675:return Us;case 35676:return Ws;case 5124:case 35670:return Gs;case 35667:case 35671:return Ks;case 35668:case 35672:return qs;case 35669:case 35673:return Js;case 5125:return Ys;case 36294:return Xs;case 36295:return Zs;case 36296:return Qs;case 35678:case 36198:case 36298:case 36306:case 35682:return $s;case 35679:case 36299:case 36307:return ec;case 35680:case 36300:case 36308:case 36293:return tc;case 36289:case 36303:case 36311:case 36292:return nc}}var ic=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=Ls(t.type)}},ac=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=rc(t.type)}},oc=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},sc=/(\w+)(\])?(\[|\.)?/g;function cc(e,t){e.seq.push(t),e.map[t.id]=t}function lc(e,t,n){let r=e.name,i=r.length;for(sc.lastIndex=0;;){let a=sc.exec(r),o=sc.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){cc(n,l===void 0?new ic(s,e,t):new ac(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new oc(s),cc(n,e)),n=e}}}var uc=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);lc(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function dc(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var fc=37297,pc=0;function mc(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}var hc=new en;function gc(e){on._getMatrix(hc,on.workingColorSpace,e);let t=`mat3( ${hc.elements.map(e=>e.toFixed(4))} )`;switch(on.getTransfer(e)){case xt:return[t,`LinearTransferOETF`];case St:return[t,`sRGBTransferOETF`];default:return Nt(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}function _c(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+mc(e.getShaderSource(t),r)}return i}function vc(e,t){let n=gc(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( ${n[0]} * value.rgb, value.a ) );`,`}`].join(`
`)}var yc={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`};function bc(e,t){let n=yc[t];return n===void 0?(Nt(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 `+e+`( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 `+e+`( vec3 color ) { return `+n+`ToneMapping( color ); }`}var xc=new L;function Sc(){return on.getLuminanceCoefficients(xc),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${xc.x.toFixed(4)}, ${xc.y.toFixed(4)}, ${xc.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)}function Cc(e){return[e.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,e.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(Ec).join(`
`)}function wc(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function Tc(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function Ec(e){return e!==``}function Dc(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function Oc(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var kc=/^[ \t]*#include +<([\w\d./]+)>/gm;function Ac(e){return e.replace(kc,jc)}function jc(e,t){let n=bo[t];if(n===void 0)throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`);return Ac(n)}var Mc=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Nc(e){return e.replace(Mc,Pc)}function Pc(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function Fc(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}var Ic={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`};function Lc(e){return Ic[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}var Rc={302:`ENVMAP_MODE_REFRACTION`};function zc(e){return e.envMap===!1?`ENVMAP_MODE_REFLECTION`:Rc[e.envMapMode]||`ENVMAP_MODE_REFLECTION`}var Bc={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function Vc(e){return e.envMap===!1?`ENVMAP_BLENDING_NONE`:Bc[e.combine]||`ENVMAP_BLENDING_NONE`}function Hc(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=Lc(n),l=n.envMapPMREM===!0?`ENVMAP_TYPE_PMREM`:`ENVMAP_TYPE_CUBE`,u=zc(n),d=Vc(n),f=Cc(n),p=wc(a),m=i.createProgram(),h,g,_=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?(h=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(Ec).join(`
`),h.length>0&&(h+=`
`),g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(Ec).join(`
`),g.length>0&&(g+=`
`)):(h=[Fc(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.diffuseRoughnessMapUv?`#define DIFFUSE_ROUGHNESSMAP_UV `+n.diffuseRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(Ec).join(`
`),g=[Fc(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMapPMREM?`#define ENVMAP_MAX_LOD `+n.envMapMaxLod+`.0`:``,n.envMapPMREM?`#define ENVMAP_SIZE `+n.envMapSize+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughness?`#define USE_DIFFUSE_ROUGHNESS`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:bo.tonemapping_pars_fragment,n.toneMapping===0?``:bc(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,bo.colorspace_pars_fragment,vc(`linearToOutputTexel`,n.outputColorSpace),Sc(),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(Ec).join(`
`)),o=Ac(o),o=Dc(o,n),o=Oc(o,n),s=Ac(s),s=Dc(s,n),s=Oc(s,n),o=Nc(o),s=Nc(s),n.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,h=[f,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+h,g=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+g);let v=_+h+o,y=_+g+s,b=dc(i,i.VERTEX_SHADER,v),x=dc(i,i.FRAGMENT_SHADER,y);i.attachShader(m,b),i.attachShader(m,x),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(m,0,`position`):i.bindAttribLocation(m,0,n.index0AttributeName),i.linkProgram(m);function S(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(m)||``,r=i.getShaderInfoLog(b)||``,a=i.getShaderInfoLog(x)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(m,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,m,b,x);else{let e=_c(i,b,`vertex`),n=_c(i,x,`fragment`);Pt(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(m,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):Nt(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:h},fragmentShader:{log:c,prefix:g}})}i.deleteShader(b),i.deleteShader(x),C=new uc(i,m),w=Tc(i,m)}let C;this.getUniforms=function(){return C===void 0&&S(this),C};let w;this.getAttributes=function(){return w===void 0&&S(this),w};let T=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return T===!1&&(T=i.getProgramParameter(m,fc)),T},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(m),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=pc++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=b,this.fragmentShader=x,this}var Uc=0,Wc=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new Gc(e),t.set(e,n)),n}},Gc=class{constructor(e){this.id=Uc++,this.code=e,this.usedTimes=0}};function Kc(e){return e===1030||e===37490||e===36285}function qc(e,t,n,r,i,a){let o=new Nn,s=new Wc,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function p(e){return c.add(e),e===0?`uv`:`uv${e}`}function m(i,o,l,u,m,h){let g=u.fog,_=m.geometry,v=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?u.environment:null,y=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,b=t.get(i.envMap||v,y),x=f[i.type],S=r.precision;i.precision!==null&&(S=r.getMaxPrecision(i.precision),S!==i.precision&&Nt(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,S,`instead.`));let C=_.morphAttributes.position||_.morphAttributes.normal||_.morphAttributes.color,w=C===void 0?0:C.length,T=0;_.morphAttributes.position!==void 0&&(T=1),_.morphAttributes.normal!==void 0&&(T=2),_.morphAttributes.color!==void 0&&(T=3);let E,D,O,k;if(x){let e=xo[x];E=e.vertexShader,D=e.fragmentShader}else{E=i.vertexShader,D=i.fragmentShader;let e=s.getVertexShaderStage(i),t=s.getFragmentShaderStage(i);s.update(i,e,t),O=e.id,k=t.id}let A=e.getRenderTarget(),j=e.state.buffers.depth.getReversed(),M=m.isInstancedMesh===!0,N=m.isBatchedMesh===!0,ee=!!i.map,te=!!i.matcap,ne=!!b,P=ne&&b.isPMREMTexture===!0,re=!!i.aoMap,ie=!!i.lightMap,ae=!!i.bumpMap&&i.wireframe===!1,oe=!!i.normalMap,se=!!i.displacementMap,ce=!!i.emissiveMap,le=!!i.metalnessMap,ue=!!i.roughnessMap,de=i.anisotropy>0,fe=i.clearcoat>0,pe=i.diffuseRoughness>0,me=i.dispersion>0,he=i.retroreflectivity>0,ge=i.iridescence>0,_e=i.sheen>0,ve=i.transmission>0,ye=de&&!!i.anisotropyMap,be=fe&&!!i.clearcoatMap,xe=fe&&!!i.clearcoatNormalMap,Se=fe&&!!i.clearcoatRoughnessMap,Ce=pe&&!!i.diffuseRoughnessMap,we=ge&&!!i.iridescenceMap,Te=ge&&!!i.iridescenceThicknessMap,Ee=_e&&!!i.sheenColorMap,De=_e&&!!i.sheenRoughnessMap,Oe=!!i.specularMap,ke=!!i.specularColorMap,Ae=!!i.specularIntensityMap,je=ve&&!!i.transmissionMap,Me=ve&&!!i.thicknessMap,Ne=!!i.gradientMap,Pe=!!i.alphaMap,F=i.alphaTest>0,Fe=!!i.alphaHash,Ie=!!i.extensions,Le=0;i.toneMapped&&(A===null||A.isXRRenderTarget===!0)&&(Le=e.toneMapping);let I=P?b.isCompressedCubeTexture?b.image[0].mipmaps:b.mipmaps:null,Re={shaderID:x,shaderType:i.type,shaderName:i.name,vertexShader:E,fragmentShader:D,defines:i.defines,customVertexShaderID:O,customFragmentShaderID:k,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:S,batching:N,batchingColor:N&&m._colorsTexture!==null,instancing:M,instancingColor:M&&m.instanceColor!==null,instancingMorph:M&&m.morphTexture!==null,outputColorSpace:A===null?e.outputColorSpace:A.isXRRenderTarget===!0?A.texture.colorSpace:on.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:ee,matcap:te,envMap:ne,envMapMode:ne&&b.mapping,envMapPMREM:P,envMapMaxLod:P?I.length-1:null,envMapSize:P?I[0].width:null,aoMap:re,lightMap:ie,bumpMap:ae,normalMap:oe,displacementMap:se,emissiveMap:ce,normalMapObjectSpace:oe&&i.normalMapType===1,normalMapTangentSpace:oe&&i.normalMapType===0,packedNormalMap:oe&&i.normalMapType===0&&Kc(i.normalMap.format),metalnessMap:le,roughnessMap:ue,anisotropy:de,anisotropyMap:ye,clearcoat:fe,clearcoatMap:be,clearcoatNormalMap:xe,clearcoatRoughnessMap:Se,diffuseRoughness:pe,diffuseRoughnessMap:Ce,dispersion:me,retroreflection:he,iridescence:ge,iridescenceMap:we,iridescenceThicknessMap:Te,sheen:_e,sheenColorMap:Ee,sheenRoughnessMap:De,specularMap:Oe,specularColorMap:ke,specularIntensityMap:Ae,transmission:ve,transmissionMap:je,thicknessMap:Me,gradientMap:Ne,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:Pe,alphaTest:F,alphaHash:Fe,combine:i.combine,mapUv:ee&&p(i.map.channel),aoMapUv:re&&p(i.aoMap.channel),lightMapUv:ie&&p(i.lightMap.channel),bumpMapUv:ae&&p(i.bumpMap.channel),normalMapUv:oe&&p(i.normalMap.channel),displacementMapUv:se&&p(i.displacementMap.channel),emissiveMapUv:ce&&p(i.emissiveMap.channel),metalnessMapUv:le&&p(i.metalnessMap.channel),roughnessMapUv:ue&&p(i.roughnessMap.channel),anisotropyMapUv:ye&&p(i.anisotropyMap.channel),clearcoatMapUv:be&&p(i.clearcoatMap.channel),clearcoatNormalMapUv:xe&&p(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Se&&p(i.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:Ce&&p(i.diffuseRoughnessMap.channel),iridescenceMapUv:we&&p(i.iridescenceMap.channel),iridescenceThicknessMapUv:Te&&p(i.iridescenceThicknessMap.channel),sheenColorMapUv:Ee&&p(i.sheenColorMap.channel),sheenRoughnessMapUv:De&&p(i.sheenRoughnessMap.channel),specularMapUv:Oe&&p(i.specularMap.channel),specularColorMapUv:ke&&p(i.specularColorMap.channel),specularIntensityMapUv:Ae&&p(i.specularIntensityMap.channel),transmissionMapUv:je&&p(i.transmissionMap.channel),thicknessMapUv:Me&&p(i.thicknessMap.channel),alphaMapUv:Pe&&p(i.alphaMap.channel),vertexTangents:!!_.attributes.tangent&&(oe||de),vertexNormals:!!_.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!_.attributes.color&&_.attributes.color.itemSize===4,pointsUvs:m.isPoints===!0&&!!_.attributes.uv&&(ee||Pe),fog:!!g,useFog:i.fog===!0,fogExp2:!!g&&g.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||_.attributes.normal===void 0&&oe===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:j,skinning:m.isSkinnedMesh===!0,hasPositionAttribute:_.attributes.position!==void 0,morphTargets:_.morphAttributes.position!==void 0,morphNormals:_.morphAttributes.normal!==void 0,morphColors:_.morphAttributes.color!==void 0,morphTargetsCount:w,morphTextureStride:T,numSunLights:o.sun.length,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numSunLightShadows:o.sunShadowMap.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbes:o.numLightProbes,numLightProbeGrids:h.filter(e=>e.texture!==null).length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:Le,decodeVideoTexture:ee&&i.map.isVideoTexture===!0&&on.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:ce&&i.emissiveMap.isVideoTexture===!0&&on.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:Ie&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(Ie&&i.extensions.multiDraw===!0||N)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return Re.vertexUv1s=c.has(1),Re.vertexUv2s=c.has(2),Re.vertexUv3s=c.has(3),c.clear(),Re}function h(t){let n=[];if(t.shaderID?n.push(t.shaderID):(n.push(t.customVertexShaderID),n.push(t.customFragmentShaderID)),t.defines!==void 0)for(let e in t.defines)n.push(e),n.push(t.defines[e]);return t.isRawShaderMaterial===!1&&(g(n,t),_(n,t),n.push(e.outputColorSpace)),n.push(t.customProgramCacheKey),n.join()}function g(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapPMREM),e.push(t.envMapMaxLod),e.push(t.envMapSize),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.diffuseRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.numSunLights),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numSunLightShadows),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbes),e.push(t.numLightProbeGrids),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function _(e,t){o.disableAll(),t.instancing&&o.enable(0),t.instancingColor&&o.enable(1),t.instancingMorph&&o.enable(2),t.matcap&&o.enable(3),t.envMap&&o.enable(4),t.normalMapObjectSpace&&o.enable(5),t.normalMapTangentSpace&&o.enable(6),t.clearcoat&&o.enable(7),t.iridescence&&o.enable(8),t.alphaTest&&o.enable(9),t.vertexColors&&o.enable(10),t.vertexAlphas&&o.enable(11),t.vertexUv1s&&o.enable(12),t.vertexUv2s&&o.enable(13),t.vertexUv3s&&o.enable(14),t.vertexTangents&&o.enable(15),t.anisotropy&&o.enable(16),t.alphaHash&&o.enable(17),t.batching&&o.enable(18),t.dispersion&&o.enable(19),t.retroreflection&&o.enable(24),t.diffuseRoughness&&o.enable(25),t.batchingColor&&o.enable(20),t.gradientMap&&o.enable(21),t.packedNormalMap&&o.enable(22),t.vertexNormals&&o.enable(23),e.push(o.mask),o.disableAll(),t.fog&&o.enable(0),t.useFog&&o.enable(1),t.flatShading&&o.enable(2),t.logarithmicDepthBuffer&&o.enable(3),t.reversedDepthBuffer&&o.enable(4),t.skinning&&o.enable(5),t.morphTargets&&o.enable(6),t.morphNormals&&o.enable(7),t.morphColors&&o.enable(8),t.premultipliedAlpha&&o.enable(9),t.shadowMapEnabled&&o.enable(10),t.doubleSided&&o.enable(11),t.flipSided&&o.enable(12),t.useDepthPacking&&o.enable(13),t.dithering&&o.enable(14),t.transmission&&o.enable(15),t.sheen&&o.enable(16),t.opaque&&o.enable(17),t.pointsUvs&&o.enable(18),t.decodeVideoTexture&&o.enable(19),t.decodeVideoTextureEmissive&&o.enable(20),t.alphaToCoverage&&o.enable(21),t.numLightProbeGrids>0&&o.enable(22),t.hasPositionAttribute&&o.enable(23),e.push(o.mask)}function v(e){let t=f[e.type],n;if(t){let e=xo[t];n=sa.clone(e.uniforms)}else n=e.uniforms;return n}function y(t,n){let r=u.get(n);return r===void 0?(r=new Hc(e,n,t,i),l.push(r),u.set(n,r)):++r.usedTimes,r}function b(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),u.delete(e.cacheKey),e.destroy()}}function x(e){s.remove(e)}function S(){s.dispose()}return{getParameters:m,getProgramCacheKey:h,getUniforms:v,acquireProgram:y,releaseProgram:b,releaseShaderCache:x,programs:l,dispose:S}}function Jc(){let e=new WeakMap;function t(t){return e.has(t)}function n(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n}function r(t){e.delete(t)}function i(t,n,r){e.get(t)[n]=r}function a(){e=new WeakMap}return{has:t,get:n,remove:r,update:i,dispose:a}}function Yc(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function Xc(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function Zc(){let e=[],t=0,n=[],r=[],i=[];function a(){t=0,n.length=0,r.length=0,i.length=0}function o(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function s(n,r,i,a,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:o(n),groupOrder:a,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=o(n),l.groupOrder=a,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}function c(e,t,a,o,c,l,u){u.reversedDepth===!0&&(c=-c);let d=s(e,t,a,o,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)}function l(e,t,a,o,c,l){let u=s(e,t,a,o,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)}function u(e,t){n.length>1&&n.sort(e||Yc),r.length>1&&r.sort(t||Xc),i.length>1&&i.sort(t||Xc)}function d(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}}return{opaque:n,transmissive:r,transparent:i,init:a,push:c,unshift:l,finish:d,sort:u}}function Qc(){let e=new WeakMap;function t(t,n){let r=e.get(t),i;return r===void 0?(i=new Zc,e.set(t,[i])):n>=r.length?(i=new Zc,r.push(i)):i=r[n],i}function n(){e=new WeakMap}return{get:t,dispose:n}}function $c(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new L,color:new nr};break;case`SpotLight`:n={position:new L,direction:new L,color:new nr,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new L,color:new nr,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new L,skyColor:new nr,groundColor:new nr};break;case`RectAreaLight`:n={color:new nr,position:new L,halfWidth:new L,halfHeight:new L}}return e[t.id]=n,n}}}function el(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Xt};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Xt,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var tl=0;function nl(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function rl(e){let t=new $c,n=el(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let e=0;e<9;e++)r.probe.push(new L);let i=new L,a=new Sn,o=new Sn;function s(i){let a=0,o=0,s=0;for(let e=0;e<9;e++)r.probe[e].set(0,0,0);let c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0,x=0;i.sort(nl);for(let e=0,S=i.length;e<S;e++){let S=i[e],C=S.color,w=S.intensity,T=S.distance,E=null;if(S.shadow&&S.shadow.map&&(E=S.shadow.map.texture.format===1030?S.shadow.map.texture:S.shadow.map.depthTexture||S.shadow.map.texture),S.isAmbientLight)a+=C.r*w,o+=C.g*w,s+=C.b*w;else if(S.isLightProbe){for(let e=0;e<9;e++)r.probe[e].addScaledVector(S.sh.coefficients[e],w);x++}else if(S.isSunLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=E;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(S.isDirectionalLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=E,r.directionalShadowMatrix[d]=S.shadow.matrix,g++}r.directional[d]=e,d++}else if(S.isSpotLight){let e=t.get(S);e.position.setFromMatrixPosition(S.matrixWorld),e.color.copy(C).multiplyScalar(w),e.distance=T,e.coneCos=Math.cos(S.angle),e.penumbraCos=Math.cos(S.angle*(1-S.penumbra)),e.decay=S.decay,r.spot[p]=e;let i=S.shadow;if(S.map&&(r.spotLightMap[y]=S.map,y++,i.updateMatrices(S),S.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,S.castShadow){let e=n.get(S);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=E,v++}p++}else if(S.isRectAreaLight){let e=t.get(S);e.color.copy(C).multiplyScalar(w),e.halfWidth.set(S.width*.5,0,0),e.halfHeight.set(0,S.height*.5,0),r.rectArea[m]=e,m++}else if(S.isPointLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),e.distance=S.distance,e.decay=S.decay,S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=E,r.pointShadowMatrix[f]=S.shadow.matrix,_++}r.point[f]=e,f++}else if(S.isHemisphereLight){let e=t.get(S);e.skyColor.copy(S.color).multiplyScalar(w),e.groundColor.copy(S.groundColor).multiplyScalar(w),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=W.LTC_FLOAT_1,r.rectAreaLTC2=W.LTC_FLOAT_2):(r.rectAreaLTC1=W.LTC_HALF_1,r.rectAreaLTC2=W.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let S=r.hash;(S.sunLength!==c||S.directionalLength!==d||S.pointLength!==f||S.spotLength!==p||S.rectAreaLength!==m||S.hemiLength!==h||S.numSunShadows!==l||S.numDirectionalShadows!==g||S.numPointShadows!==_||S.numSpotShadows!==v||S.numSpotMaps!==y||S.numLightProbes!==x)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,r.numLightProbes=x,S.sunLength=c,S.directionalLength=d,S.pointLength=f,S.spotLength=p,S.rectAreaLength=m,S.hemiLength=h,S.numSunShadows=l,S.numDirectionalShadows=g,S.numPointShadows=_,S.numSpotShadows=v,S.numSpotMaps=y,S.numLightProbes=x,r.version=tl++)}function c(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}}return{setup:s,setupView:c,state:r}}function il(e){let t=new rl(e),n=[],r=[],i=[];function a(e){u.camera=e,n.length=0,r.length=0,i.length=0}function o(e){e.isLightProbeGrid?i.push(e):n.push(e)}function s(e){r.push(e)}function c(){t.setup(n),i.sort((e,t)=>e.priority-t.priority||e.id-t.id)}function l(e){t.setupView(n,e)}let u={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:a,state:u,setupLights:c,setupLightsView:l,pushLight:o,pushShadow:s}}function al(e){let t=new WeakMap;function n(n,r=0){let i=t.get(n),a;return i===void 0?(a=new il(e),t.set(n,[a])):r>=i.length?(a=new il(e),i.push(a)):a=i[r],a}function r(){t=new WeakMap}return{get:n,dispose:r}}var ol=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,sl=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,cl=[new L(1,0,0),new L(-1,0,0),new L(0,1,0),new L(0,-1,0),new L(0,0,1),new L(0,0,-1)],ll=[new L(0,-1,0),new L(0,-1,0),new L(0,0,1),new L(0,0,-1),new L(0,-1,0),new L(0,-1,0)],ul=new Sn,dl=new L,fl=new L;function pl(e,t,n){let r=new Oi,i=new Xt,a=new Xt,o=new _n,s=new fa,c=new pa,l={},u=n.maxTextureSize,d={0:1,1:0,2:2},f=new ua({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Xt},radius:{value:4}},vertexShader:ol,fragmentShader:sl}),p=f.clone();p.defines.HORIZONTAL_PASS=1;let m=new $r;m.setAttribute(`position`,new Rr(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let h=new B(m,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let _=this.type;this.render=function(t,n,s){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||t.length===0)return;this.type===2&&(Nt(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let c=e.getRenderTarget(),l=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),f=e.state;f.setBlending(0),f.buffers.depth.getReversed()===!0?f.buffers.color.setClear(0,0,0,0):f.buffers.color.setClear(1,1,1,1),f.buffers.depth.setTest(!0),f.setScissorTest(!1);let p=_!==this.type;p&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let c=0,l=t.length;c<l;c++){let l=t[c],d=l.shadow;if(d===void 0){Nt(`WebGLShadowMap:`,l,`has no shadow.`);continue}if(d.autoUpdate===!1&&d.needsUpdate===!1)continue;i.copy(d.mapSize);let m=d.getFrameExtents();i.multiply(m),a.copy(d.mapSize),(i.x>u||i.y>u)&&(i.x>u&&(a.x=Math.floor(u/m.x),i.x=a.x*m.x,d.mapSize.x=a.x),i.y>u&&(a.y=Math.floor(u/m.y),i.y=a.y*m.y,d.mapSize.y=a.y));let h=e.state.buffers.depth.getReversed();if(d.camera._reversedDepth=h,d.map===null||p===!0){if(d.map!==null&&(d.map.depthTexture!==null&&(d.map.depthTexture.dispose(),d.map.depthTexture=null),d.map.dispose()),this.type===3){if(l.isPointLight){Nt(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}d.map=new yn(i.x,i.y,{format:Oe,type:he,minFilter:ae,magFilter:ae,generateMipmaps:!1}),d.map.texture.name=l.name+`.shadowMap`,d.map.depthTexture=new Ui(i.x,i.y,me),d.map.depthTexture.name=l.name+`.shadowMapDepth`,d.map.depthTexture.format=we,d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=P,d.map.depthTexture.magFilter=P}else l.isPointLight?(d.map=new Ao(i.x),d.map.depthTexture=new Wi(i.x,pe)):(d.map=new yn(i.x,i.y),d.map.depthTexture=new Ui(i.x,i.y,pe)),d.map.depthTexture.name=l.name+`.shadowMap`,d.map.depthTexture.format=we,this.type===1?(d.map.depthTexture.compareFunction=h?518:515,d.map.depthTexture.minFilter=ae,d.map.depthTexture.magFilter=ae):(d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=P,d.map.depthTexture.magFilter=P);d.camera.updateProjectionMatrix()}d.map.isWebGLCubeRenderTarget!==!0&&(d.map.width!==i.x||d.map.height!==i.y)&&d.map.setSize(i.x,i.y);let g=d.map.isWebGLCubeRenderTarget?6:d.getViewportCount();l.isPointLight!==!0&&d.updateMatrices(l,s);let _=d.camera.layers.mask&0xfffffffe?d.camera.layers:s.layers;for(let t=0;t<g;t++){let i=d.getCamera(t);if(l.isPointLight){let e=d.camera,n=d.matrix,r=l.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),dl.setFromMatrixPosition(l.matrixWorld),e.position.copy(dl),fl.copy(e.position),fl.add(cl[t]),e.up.copy(ll[t]),e.lookAt(fl),e.updateMatrixWorld(),n.makeTranslation(-dl.x,-dl.y,-dl.z),ul.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),d._frustum.setFromProjectionMatrix(ul,e.coordinateSystem,e.reversedDepth)}if(d.map.isWebGLCubeRenderTarget)e.setRenderTarget(d.map,t),e.clear();else{t===0&&(e.setRenderTarget(d.map),e.clear());let n=d.getViewport(t);o.set(a.x*n.x,a.y*n.y,a.x*n.z,a.y*n.w),f.viewport(o)}r=d.getFrustum(t),b(n,s,i,l,_,this.type)}d.isPointLightShadow!==!0&&this.type===3&&v(d,s),d.needsUpdate=!1}_=this.type,g.needsUpdate=!1,e.setRenderTarget(c,l,d)};function v(n,r){let a=t.update(h);f.defines.VSM_SAMPLES!==n.blurSamples&&(f.defines.VSM_SAMPLES=n.blurSamples,p.defines.VSM_SAMPLES=n.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),n.mapPass===null?n.mapPass=new yn(i.x,i.y,{format:Oe,type:he}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),f.uniforms.shadow_pass.value=n.map.depthTexture,f.uniforms.resolution.value.set(n.map.width,n.map.height),f.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,f,h,null),p.uniforms.shadow_pass.value=n.mapPass.texture,p.uniforms.resolution.value.set(n.map.width,n.map.height),p.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,p,h,null)}function y(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?c:s,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=l[e];r===void 0&&(r={},l[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,x)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?d[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function b(n,i,a,o,s,c){if(n.visible===!1)return;if(n.layers.test(s)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&c===3)&&(!n.frustumCulled||n.intersectsFrustum(r))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),s=n.material;if(Array.isArray(s)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=s[u.materialIndex];if(d&&d.visible){let t=y(n,d,o,c);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(s.visible){let t=y(n,s,o,c);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let l=n.children;for(let e=0,t=l.length;e<t;e++)b(l[e],i,a,o,s,c)}function x(e){e.target.removeEventListener(`dispose`,x);for(let t in l){let n=l[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function ml(e,t){function n(){let t=!1,n=new _n,r=null,i=new _n(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}}function r(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?le(e.DEPTH_TEST):ue(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=Lt[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}}function i(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?le(e.STENCIL_TEST):ue(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}}let a=new n,o=new r,s=new i,c={},l=new WeakMap,u={},d={},f={},p=new WeakMap,m=[],h=null,g=!1,_=null,v=null,y=null,b=null,x=null,S=null,C=null,w=new nr(0,0,0),T=0,E=!1,D=null,O=null,k=null,A=null,j=null,M=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),N=!1,ee=0,te=e.getParameter(e.VERSION);te.indexOf(`WebGL`)===-1?te.indexOf(`OpenGL ES`)!==-1&&(ee=parseFloat(/^OpenGL ES (\d)/.exec(te)[1]),N=ee>=2):(ee=parseFloat(/^WebGL (\d)/.exec(te)[1]),N=ee>=1);let ne=null,P={},re=e.getParameter(e.SCISSOR_BOX),ie=e.getParameter(e.VIEWPORT),ae=new _n().fromArray(re),oe=new _n().fromArray(ie);function se(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let ce={};ce[e.TEXTURE_2D]=se(e.TEXTURE_2D,e.TEXTURE_2D,1),ce[e.TEXTURE_CUBE_MAP]=se(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),ce[e.TEXTURE_2D_ARRAY]=se(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),ce[e.TEXTURE_3D]=se(e.TEXTURE_3D,e.TEXTURE_3D,1,1),a.setClear(0,0,0,1),o.setClear(1),s.setClear(0),le(e.DEPTH_TEST),o.setFunc(3),ve(!1),ye(1),le(e.CULL_FACE),ge(0);function le(t){u[t]!==!0&&(e.enable(t),u[t]=!0)}function ue(t){u[t]!==!1&&(e.disable(t),u[t]=!1)}function de(t,n){return f[t]!==n&&(e.bindFramebuffer(t,n),f[t]=n,t===e.DRAW_FRAMEBUFFER&&(f[e.FRAMEBUFFER]=n),t===e.FRAMEBUFFER&&(f[e.DRAW_FRAMEBUFFER]=n),!0)}function fe(t,n){let r=m,i=!1;if(t){r=p.get(n),r===void 0&&(r=[],p.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)}function pe(t){return h!==t&&(e.useProgram(t),h=t,!0)}let me={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};me[103]=e.MIN,me[104]=e.MAX;let he={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function ge(t,n,r,i,a,o,s,c,l,u){if(t===0)g===!0&&(ue(e.BLEND),g=!1);else if(g===!1&&(le(e.BLEND),g=!0),t!==5){if(t!==_||u!==E){if((v!==100||x!==100)&&(e.blendEquation(e.FUNC_ADD),v=100,x=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:Pt(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:Pt(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:Pt(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:Pt(`WebGLState: Invalid blending: `,t)}y=null,b=null,S=null,C=null,w.set(0,0,0),T=0,_=t,E=u}}else a||=n,o||=r,s||=i,(n!==v||a!==x)&&(e.blendEquationSeparate(me[n],me[a]),v=n,x=a),(r!==y||i!==b||o!==S||s!==C)&&(e.blendFuncSeparate(he[r],he[i],he[o],he[s]),y=r,b=i,S=o,C=s),(c.equals(w)===!1||l!==T)&&(e.blendColor(c.r,c.g,c.b,l),w.copy(c),T=l),_=t,E=!1}function _e(t,n){t.side===2?ue(e.CULL_FACE):le(e.CULL_FACE);let r=t.side===1;n&&(r=!r),ve(r),t.blending===1&&t.transparent===!1?ge(0):ge(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),o.setFunc(t.depthFunc),o.setTest(t.depthTest),o.setMask(t.depthWrite),a.setMask(t.colorWrite);let i=t.stencilWrite;s.setTest(i),i&&(s.setMask(t.stencilWriteMask),s.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),s.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),xe(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?le(e.SAMPLE_ALPHA_TO_COVERAGE):ue(e.SAMPLE_ALPHA_TO_COVERAGE)}function ve(t){D!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),D=t)}function ye(t){t===0?ue(e.CULL_FACE):(le(e.CULL_FACE),t!==O&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),O=t}function be(t){t!==k&&(N&&e.lineWidth(t),k=t)}function xe(t,n,r){t?(le(e.POLYGON_OFFSET_FILL),(A!==n||j!==r)&&(A=n,j=r,o.getReversed()&&(n=-n,r=-r),e.polygonOffset(n,r))):ue(e.POLYGON_OFFSET_FILL)}function Se(t){t?le(e.SCISSOR_TEST):ue(e.SCISSOR_TEST)}function Ce(t){t===void 0&&(t=e.TEXTURE0+M-1),ne!==t&&(e.activeTexture(t),ne=t)}function we(t,n,r){r===void 0&&(r=ne===null?e.TEXTURE0+M-1:ne);let i=P[r];i===void 0&&(i={type:void 0,texture:void 0},P[r]=i),(i.type!==t||i.texture!==n)&&(ne!==r&&(e.activeTexture(r),ne=r),e.bindTexture(t,n||ce[t]),i.type=t,i.texture=n)}function Te(){let t=P[ne];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)}function Ee(){try{e.compressedTexImage2D(...arguments)}catch(e){Pt(`WebGLState:`,e)}}function De(){try{e.compressedTexImage3D(...arguments)}catch(e){Pt(`WebGLState:`,e)}}function Oe(){try{e.texSubImage2D(...arguments)}catch(e){Pt(`WebGLState:`,e)}}function ke(){try{e.texSubImage3D(...arguments)}catch(e){Pt(`WebGLState:`,e)}}function Ae(){try{e.compressedTexSubImage2D(...arguments)}catch(e){Pt(`WebGLState:`,e)}}function je(){try{e.compressedTexSubImage3D(...arguments)}catch(e){Pt(`WebGLState:`,e)}}function Me(){try{e.texStorage2D(...arguments)}catch(e){Pt(`WebGLState:`,e)}}function Ne(){try{e.texStorage3D(...arguments)}catch(e){Pt(`WebGLState:`,e)}}function Pe(){try{e.texImage2D(...arguments)}catch(e){Pt(`WebGLState:`,e)}}function F(){try{e.texImage3D(...arguments)}catch(e){Pt(`WebGLState:`,e)}}function Fe(t){return d[t]===void 0?e.getParameter(t):d[t]}function Ie(t,n){d[t]!==n&&(e.pixelStorei(t,n),d[t]=n)}function Le(t){ae.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),ae.copy(t))}function I(t){oe.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),oe.copy(t))}function Re(t,n){let r=l.get(n);r===void 0&&(r=new WeakMap,l.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),e.uniformBlockBinding(n,i,i),r.set(t,i))}function ze(t,n,r){let i=l.get(n).get(t);c[i]!==r&&(e.bindBufferBase(e.UNIFORM_BUFFER,i,r),c[i]=r)}function Be(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),o.setReversed(!1),e.clearDepth(1),e.stencilMask(0xffffffff),e.stencilFunc(e.ALWAYS,0,0xffffffff),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),u={},d={},ne=null,P={},f={},c={},p=new WeakMap,m=[],h=null,g=!1,_=null,v=null,y=null,b=null,x=null,S=null,C=null,w=new nr(0,0,0),T=0,E=!1,D=null,O=null,k=null,A=null,j=null,ae.set(0,0,e.canvas.width,e.canvas.height),oe.set(0,0,e.canvas.width,e.canvas.height),a.reset(),o.reset(),s.reset()}return{buffers:{color:a,depth:o,stencil:s},enable:le,disable:ue,bindFramebuffer:de,drawBuffers:fe,useProgram:pe,setBlending:ge,setMaterial:_e,setFlipSided:ve,setCullFace:ye,setLineWidth:be,setPolygonOffset:xe,setScissorTest:Se,activeTexture:Ce,bindTexture:we,unbindTexture:Te,compressedTexImage2D:Ee,compressedTexImage3D:De,texImage2D:Pe,texImage3D:F,pixelStorei:Ie,getParameter:Fe,updateUBOMapping:Re,uniformBlockBinding:ze,texStorage2D:Me,texStorage3D:Ne,texSubImage2D:Oe,texSubImage3D:ke,compressedTexSubImage2D:Ae,compressedTexSubImage3D:je,scissor:Le,viewport:I,reset:Be}}function hl(e,t,n,r,i,a,o){let s=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,c=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),l=new Xt,u=new WeakMap,d=new Set,f,p=new WeakMap,m=new Set,h=new FinalizationRegistry(e=>m.delete(e)),g=!1;try{g=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function _(e,t){return g?new OffscreenCanvas(e,t):Ot(`canvas`)}function v(e,t,n){let r=1,i=je(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);f===void 0&&(f=_(n,a));let o=t?_(n,a):f;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),Nt(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&Nt(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function y(e){return e.generateMipmaps}function b(t){e.generateMipmap(t)}function x(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function S(n,r,i,a,o,s=!1){if(n!==null){if(e[n]!==void 0)return e[n];Nt(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let c;a&&(c=t.get(`EXT_texture_norm16`),c||Nt(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let l=r;if(r===e.RED&&(i===e.FLOAT&&(l=e.R32F),i===e.HALF_FLOAT&&(l=e.R16F),i===e.UNSIGNED_BYTE&&(l=e.R8),i===e.UNSIGNED_SHORT&&c&&(l=c.R16_EXT),i===e.SHORT&&c&&(l=c.R16_SNORM_EXT)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.R8UI),i===e.UNSIGNED_SHORT&&(l=e.R16UI),i===e.UNSIGNED_INT&&(l=e.R32UI),i===e.BYTE&&(l=e.R8I),i===e.SHORT&&(l=e.R16I),i===e.INT&&(l=e.R32I)),r===e.RG&&(i===e.FLOAT&&(l=e.RG32F),i===e.HALF_FLOAT&&(l=e.RG16F),i===e.UNSIGNED_BYTE&&(l=e.RG8),i===e.UNSIGNED_SHORT&&c&&(l=c.RG16_EXT),i===e.SHORT&&c&&(l=c.RG16_SNORM_EXT)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RG8UI),i===e.UNSIGNED_SHORT&&(l=e.RG16UI),i===e.UNSIGNED_INT&&(l=e.RG32UI),i===e.BYTE&&(l=e.RG8I),i===e.SHORT&&(l=e.RG16I),i===e.INT&&(l=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGB8UI),i===e.UNSIGNED_SHORT&&(l=e.RGB16UI),i===e.UNSIGNED_INT&&(l=e.RGB32UI),i===e.BYTE&&(l=e.RGB8I),i===e.SHORT&&(l=e.RGB16I),i===e.INT&&(l=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(l=e.RGBA16UI),i===e.UNSIGNED_INT&&(l=e.RGBA32UI),i===e.BYTE&&(l=e.RGBA8I),i===e.SHORT&&(l=e.RGBA16I),i===e.INT&&(l=e.RGBA32I)),r===e.RGB&&(i===e.UNSIGNED_SHORT&&c&&(l=c.RGB16_EXT),i===e.SHORT&&c&&(l=c.RGB16_SNORM_EXT),i===e.UNSIGNED_INT_5_9_9_9_REV&&(l=e.RGB9_E5),i===e.UNSIGNED_INT_10F_11F_11F_REV&&(l=e.R11F_G11F_B10F)),r===e.RGBA){let t=s?xt:on.getTransfer(o);i===e.FLOAT&&(l=e.RGBA32F),i===e.HALF_FLOAT&&(l=e.RGBA16F),i===e.UNSIGNED_BYTE&&(l=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT&&c&&(l=c.RGBA16_EXT),i===e.SHORT&&c&&(l=c.RGBA16_SNORM_EXT),i===e.UNSIGNED_SHORT_4_4_4_4&&(l=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(l=e.RGB5_A1)}return(l===e.R16F||l===e.R32F||l===e.RG16F||l===e.RG32F||l===e.RGBA16F||l===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),l}function C(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,Nt(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function w(e,t){return y(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function T(e){let t=new WeakRef(e);r.get(e).__ref=t,m.add(t),h.register(e,t,t)}function E(e){let t=r.get(e).__ref;t!==void 0&&(m.delete(t),h.unregister(t))}function D(e){k(e.target)}function O(e){A(e.target)}function k(e){e.removeEventListener(`dispose`,D),E(e),j(e),e.isVideoTexture&&u.delete(e),e.isHTMLTexture&&d.delete(e)}function A(e){e.removeEventListener(`dispose`,O),E(e),N(e)}function j(e){let t=r.get(e);if(t.__webglInit===void 0)return;let n=e.source,i=p.get(n);if(i){let r=i[t.__cacheKey];r.usedTimes--,r.usedTimes===0&&M(e),Object.keys(i).length===0&&p.delete(n)}r.remove(e)}function M(t){let n=r.get(t);e.deleteTexture(n.__webglTexture);let i=t.source,a=p.get(i);delete a[n.__cacheKey],o.memory.textures--}function N(t){let n=r.get(t);n.__depthDisposeCallback&&n.__depthDisposeCallback();let i=t.depthTexture;if(i&&i.renderTarget===t&&k(i),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let a=t.textures;for(let t=0,n=a.length;t<n;t++){let n=r.get(a[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),o.memory.textures--),r.remove(a[t])}r.remove(t)}let ce=0;function le(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.mipmapsAutoUpdate),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function ue(t,i){let a=r.get(t);if(t.isVideoTexture&&ke(t),t.isRenderTargetTexture===!1&&t.isExternalTexture!==!0&&t.version>0&&a.__version!==t.version){let e=t.image;if(e===null)Nt(`WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)Nt(`WebGLRenderer: Texture marked for update but image is incomplete`);else{ye(a,t,i);return}}else t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null);n.bindTexture(e.TEXTURE_2D,a.__webglTexture,e.TEXTURE0+i)}function de(t,i){let a=r.get(t);t.version>0&&a.__version!==t.version?be(a,t,i):n.bindTexture(e.TEXTURE_CUBE_MAP,a.__webglTexture,e.TEXTURE0+i)}let fe={[ee]:e.REPEAT,[te]:e.CLAMP_TO_EDGE,[ne]:e.MIRRORED_REPEAT},pe={[P]:e.NEAREST,[re]:e.NEAREST_MIPMAP_NEAREST,[ie]:e.NEAREST_MIPMAP_LINEAR,[ae]:e.LINEAR,[oe]:e.LINEAR_MIPMAP_NEAREST,[se]:e.LINEAR_MIPMAP_LINEAR},me={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function he(n,a){if(a.type===1015&&t.has(`OES_texture_float_linear`)===!1&&(a.magFilter===1006||a.magFilter===1007||a.magFilter===1005||a.magFilter===1008||a.minFilter===1006||a.minFilter===1007||a.minFilter===1005||a.minFilter===1008)&&Nt(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.`),e.texParameteri(n,e.TEXTURE_WRAP_S,fe[a.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,fe[a.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,fe[a.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,pe[a.magFilter]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,pe[a.minFilter]),a.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,me[a.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(a.magFilter===1003||a.minFilter!==1005&&a.minFilter!==1008||a.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(a.anisotropy>1||r.get(a).__currentAnisotropy){let o=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,o.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(a.anisotropy,i.getMaxAnisotropy())),r.get(a).__currentAnisotropy=a.anisotropy}}}function ge(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,D),T(n));let i=n.source,a=p.get(i);a===void 0&&(a={},p.set(i,a));let s=le(n);if(s!==t.__cacheKey){a[s]===void 0&&(a[s]={texture:e.createTexture(),usedTimes:0},o.memory.textures++,r=!0),a[s].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&M(n)),t.__cacheKey=s,t.__webglTexture=a[s].texture}return r}function _e(e,t,n){return Math.floor(Math.floor(e/n)/t)}function ve(t,r,i,a){let o=t.updateRanges;if(o.length===0)n.texSubImage2D(e.TEXTURE_2D,0,0,0,r.width,r.height,i,a,r.data);else{o.sort((e,t)=>e.start-t.start);let s=0;for(let e=1;e<o.length;e++){let t=o[s],n=o[e],i=t.start+t.count,a=_e(n.start,r.width,4),c=_e(t.start,r.width,4);n.start<=i+1&&a===c&&_e(n.start+n.count-1,r.width,4)===a?t.count=Math.max(t.count,n.start+n.count-t.start):(++s,o[s]=n)}o.length=s+1;let c=n.getParameter(e.UNPACK_ROW_LENGTH),l=n.getParameter(e.UNPACK_SKIP_PIXELS),u=n.getParameter(e.UNPACK_SKIP_ROWS);n.pixelStorei(e.UNPACK_ROW_LENGTH,r.width);for(let t=0,s=o.length;t<s;t++){let s=o[t],c=Math.floor(s.start/4),l=Math.ceil(s.count/4),u=c%r.width,d=Math.floor(c/r.width),f=l;n.pixelStorei(e.UNPACK_SKIP_PIXELS,u),n.pixelStorei(e.UNPACK_SKIP_ROWS,d),n.texSubImage2D(e.TEXTURE_2D,0,u,d,f,1,i,a,r.data)}t.clearUpdateRanges(),n.pixelStorei(e.UNPACK_ROW_LENGTH,c),n.pixelStorei(e.UNPACK_SKIP_PIXELS,l),n.pixelStorei(e.UNPACK_SKIP_ROWS,u)}}function ye(t,o,s){let c=e.TEXTURE_2D;(o.isDataArrayTexture||o.isCompressedArrayTexture)&&(c=e.TEXTURE_2D_ARRAY),o.isData3DTexture&&(c=e.TEXTURE_3D);let l=ge(t,o),u=o.source;n.bindTexture(c,t.__webglTexture,e.TEXTURE0+s);let f=r.get(u);if(u.version!==f.__version||l===!0){if(n.activeTexture(e.TEXTURE0+s),!(typeof ImageBitmap<`u`&&o.image instanceof ImageBitmap)){let t=on.getPrimaries(on.workingColorSpace),r=o.colorSpace===``?null:on.getPrimaries(o.colorSpace),i=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,i)}n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment);let t=v(o.image,!1,i.maxTextureSize);t=Ae(o,t);let r=a.convert(o.format,o.colorSpace),p=a.convert(o.type),m=S(o.internalFormat,r,p,o.normalized,o.colorSpace,o.isVideoTexture);he(c,o);let h,g=o.mipmaps,_=o.isVideoTexture!==!0,x=f.__version===void 0||l===!0,T=u.dataReady,E=w(o,t);if(o.isDepthTexture)m=C(o.format===Te,o.type),x&&(_?n.texStorage2D(e.TEXTURE_2D,1,m,t.width,t.height):n.texImage2D(e.TEXTURE_2D,0,m,t.width,t.height,0,r,p,null));else if(o.isDataTexture){if(g.length>0){_&&x&&n.texStorage2D(e.TEXTURE_2D,E,m,g[0].width,g[0].height);for(let t=0,i=g.length;t<i;t++)h=g[t],_?T&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,p,h.data):n.texImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,r,p,h.data);o.generateMipmaps=!1}else _?(x&&n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height),T&&ve(o,t,r,p)):n.texImage2D(e.TEXTURE_2D,0,m,t.width,t.height,0,r,p,t.data)}else if(o.isCompressedTexture){if(o.isCompressedArrayTexture){_&&x&&n.texStorage3D(e.TEXTURE_2D_ARRAY,E,m,g[0].width,g[0].height,t.depth);for(let i=0,a=g.length;i<a;i++)if(h=g[i],o.format!==1023){if(r!==null){if(_){if(T){if(o.layerUpdates.size>0){let t=go(h.width,h.height,o.format,o.type);for(let a of o.layerUpdates){let o=h.data.subarray(a*t/h.data.BYTES_PER_ELEMENT,(a+1)*t/h.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,a,h.width,h.height,1,r,o)}}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,0,h.width,h.height,t.depth,r,h.data)}}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,i,m,h.width,h.height,t.depth,0,h.data,0,0)}else Nt(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else _?T&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,0,h.width,h.height,t.depth,r,p,h.data):n.texImage3D(e.TEXTURE_2D_ARRAY,i,m,h.width,h.height,t.depth,0,r,p,h.data);o.layerUpdates.size>0&&o.clearLayerUpdates()}else{_&&x&&n.texStorage2D(e.TEXTURE_2D,E,m,g[0].width,g[0].height);for(let t=0,i=g.length;t<i;t++)h=g[t],o.format===1023?_?T&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,p,h.data):n.texImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,r,p,h.data):r===null?Nt(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):_?T&&n.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,h.data):n.compressedTexImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,h.data)}}else if(o.isDataArrayTexture){if(_){if(x&&n.texStorage3D(e.TEXTURE_2D_ARRAY,E,m,t.width,t.height,t.depth),T){if(o.layerUpdates.size>0){let i=go(t.width,t.height,o.format,o.type);for(let a of o.layerUpdates){let o=t.data.subarray(a*i/t.data.BYTES_PER_ELEMENT,(a+1)*i/t.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,a,t.width,t.height,1,r,p,o)}o.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,t.width,t.height,t.depth,r,p,t.data)}}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,m,t.width,t.height,t.depth,0,r,p,t.data)}else if(o.isData3DTexture)_?(x&&n.texStorage3D(e.TEXTURE_3D,E,m,t.width,t.height,t.depth),T&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,t.width,t.height,t.depth,r,p,t.data)):n.texImage3D(e.TEXTURE_3D,0,m,t.width,t.height,t.depth,0,r,p,t.data);else if(o.isFramebufferTexture){if(x){if(_)n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height);else{let i=t.width,a=t.height;for(let t=0;t<E;t++)n.texImage2D(e.TEXTURE_2D,t,m,i,a,0,r,p,null),i>>=1,a>>=1}}}else if(o.isHTMLTexture){if(`texElementImage2D`in e){let n=e.canvas;if(n.hasAttribute(`layoutsubtree`)||n.setAttribute(`layoutsubtree`,`true`),t.parentNode!==n){n.appendChild(t),d.add(o),n.onpaint=e=>{let t=e.changedElements;for(let e of d)t.includes(e.image)&&(e.needsUpdate=!0)},n.requestPaint();return}if(e.texElementImage2D.length===3)e.texElementImage2D(e.TEXTURE_2D,e.RGBA8,t);else{let n=e.RGBA,r=e.RGBA,i=e.UNSIGNED_BYTE;e.texElementImage2D(e.TEXTURE_2D,0,n,r,i,t)}e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(g.length>0){if(_&&x){let t=je(g[0]);n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height)}for(let t=0,i=g.length;t<i;t++)h=g[t],_?T&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,r,p,h):n.texImage2D(e.TEXTURE_2D,t,m,r,p,h);o.generateMipmaps=!1}else if(_){if(x){let r=je(t);n.texStorage2D(e.TEXTURE_2D,E,m,r.width,r.height)}T&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,r,p,t)}else n.texImage2D(e.TEXTURE_2D,0,m,r,p,t);y(o)&&o.mipmapsAutoUpdate===!0&&b(c),f.__version=u.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function be(t,o,s){if(o.image.length!==6)return;let c=ge(t,o),l=o.source;n.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+s);let u=r.get(l);if(l.version!==u.__version||c===!0){n.activeTexture(e.TEXTURE0+s);let t=on.getPrimaries(on.workingColorSpace),r=o.colorSpace===``?null:on.getPrimaries(o.colorSpace),d=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,d);let f=o.isCompressedTexture||o.image[0].isCompressedTexture,p=o.image[0]&&o.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=v(o.image[e],!0,i.maxCubemapSize):m[e]=p?o.image[e].image:o.image[e],m[e]=Ae(o,m[e]);let h=m[0],g=a.convert(o.format,o.colorSpace),_=a.convert(o.type),x=S(o.internalFormat,g,_,o.normalized,o.colorSpace),T=o.isVideoTexture!==!0,E=u.__version===void 0||c===!0,D=l.dataReady,O=w(o,h);he(e.TEXTURE_CUBE_MAP,o);let k;if(o.isDepthTexture){if(x=C(o.format===Te,o.type),E){if(T)n.texStorage2D(e.TEXTURE_CUBE_MAP,1,x,h.width,h.height);else for(let t=0;t<6;t++)n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,h.width,h.height,0,g,_,null)}}else if(f){T&&E&&n.texStorage2D(e.TEXTURE_CUBE_MAP,O,x,h.width,h.height);for(let t=0;t<6;t++){k=m[t].mipmaps;for(let r=0;r<k.length;r++){let i=k[r];o.format===1023?T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,g,_,i.data):g===null?Nt(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):T?D&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,i.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,i.data)}}}else{if(k=o.mipmaps,T&&E){k.length>0&&O++;let t=je(m[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,O,x,t.width,t.height)}for(let t=0;t<6;t++)if(p){T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,m[t].width,m[t].height,g,_,m[t].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,m[t].width,m[t].height,0,g,_,m[t].data);for(let r=0;r<k.length;r++){let i=k[r].image[t].image;T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,i.width,i.height,0,g,_,i.data)}}else{T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,g,_,m[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,g,_,m[t]);for(let r=0;r<k.length;r++){let i=k[r];T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,g,_,i.image[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,g,_,i.image[t])}}}y(o)&&o.mipmapsAutoUpdate===!0&&b(e.TEXTURE_CUBE_MAP),u.__version=l.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function xe(t,i,o,c,l,u){let d=a.convert(o.format,o.colorSpace),f=a.convert(o.type),p=S(o.internalFormat,d,f,o.normalized,o.colorSpace),m=r.get(i),h=r.get(o);if(h.__renderTarget=i,!m.__hasExternalTextures){let t=Math.max(1,i.width>>u),r=Math.max(1,i.height>>u);l===e.TEXTURE_3D||l===e.TEXTURE_2D_ARRAY?n.texImage3D(l,u,p,t,r,i.depth,0,d,f,null):n.texImage2D(l,u,p,t,r,0,d,f,null)}n.bindFramebuffer(e.FRAMEBUFFER,t),Oe(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,c,l,h.__webglTexture,0,De(i)):(l===e.TEXTURE_2D||l>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&l<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,c,l,h.__webglTexture,u),n.bindFramebuffer(e.FRAMEBUFFER,null)}function Se(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=C(n.stencilBuffer,a),c=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;Oe(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,De(n),o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,De(n),o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,c,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let o=t[i],c=a.convert(o.format,o.colorSpace),l=a.convert(o.type),u=S(o.internalFormat,c,l,o.normalized,o.colorSpace);Oe(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,De(n),u,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,De(n),u,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,u,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function Ce(t,i,a){let o=i.isWebGLCubeRenderTarget===!0;if(n.bindFramebuffer(e.FRAMEBUFFER,t),!(i.depthTexture&&i.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let c=r.get(i.depthTexture);c.__renderTarget=i;let l=o?i.depthTexture.image[0]:i.depthTexture.image;c.__webglTexture&&l.width===i.width&&l.height===i.height||(l.width=i.width,l.height=i.height,i.depthTexture.needsUpdate=!0),o?de(i.depthTexture,0):ue(i.depthTexture,0);let u=c.__webglTexture,d=De(i),f=o?e.TEXTURE_CUBE_MAP_POSITIVE_X+a:e.TEXTURE_2D,p=i.depthTexture.format===1027?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(i.depthTexture.format===1026)Oe(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else if(i.depthTexture.format===1027)Oe(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function we(t){let i=r.get(t),a=t.isWebGLCubeRenderTarget===!0;if(i.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(i.__depthDisposeCallback&&i.__depthDisposeCallback(),e){let t=()=>{delete i.__boundDepthTexture,delete i.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),i.__depthDisposeCallback=t}i.__boundDepthTexture=e}if(t.depthTexture&&!i.__autoAllocateDepthBuffer){if(a)for(let e=0;e<6;e++)Ce(i.__webglFramebuffer[e],t,e);else t.texture.mipmaps.length>0?Ce(i.__webglFramebuffer[0],t,0):Ce(i.__webglFramebuffer,t,0)}else if(a){i.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[r]),i.__webglDepthbuffer[r]===void 0)i.__webglDepthbuffer[r]=e.createRenderbuffer(),Se(i.__webglDepthbuffer[r],t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=i.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,a)}}else if(t.texture.mipmaps.length>0?n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[0]):n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer),i.__webglDepthbuffer===void 0)i.__webglDepthbuffer=e.createRenderbuffer(),Se(i.__webglDepthbuffer,t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,r=i.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,r)}n.bindFramebuffer(e.FRAMEBUFFER,null)}let Ee=[];function De(e){return Math.min(i.maxSamples,e.samples)}function Oe(e){let n=r.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function ke(e){let t=o.render.frame;u.get(e)!==t&&(u.set(e,t),e.update())}function Ae(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(on.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&Nt(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):Pt(`WebGLTextures: Unsupported texture color space:`,n)),t}function je(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(l.width=e.naturalWidth||e.width,l.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(l.width=e.displayWidth,l.height=e.displayHeight):(l.width=e.width,l.height=e.height),l}this.allocateTextureUnit=function(){let e=ce;return e>=i.maxTextures&&Nt(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+i.maxTextures),ce+=1,e},this.resetTextureUnits=function(){ce=0},this.getTextureUnits=function(){return ce},this.setTextureUnits=function(e){ce=e},this.setTexture2D=ue,this.setTexture2DArray=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?ye(a,t,i):(t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null),n.bindTexture(e.TEXTURE_2D_ARRAY,a.__webglTexture,e.TEXTURE0+i))},this.setTexture3D=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?ye(a,t,i):n.bindTexture(e.TEXTURE_3D,a.__webglTexture,e.TEXTURE0+i)},this.setTextureCube=de,this.rebindTextures=function(t,n,i){let a=r.get(t);n!==void 0&&xe(a.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),i!==void 0&&we(t)},this.setupRenderTarget=function(t){let i=t.texture,s=r.get(t),c=r.get(i);t.addEventListener(`dispose`,O),T(t);let l=t.textures,u=t.isWebGLCubeRenderTarget===!0,d=l.length>1;if(d||(c.__webglTexture===void 0&&(c.__webglTexture=e.createTexture()),c.__version=i.version,o.memory.textures++),u){s.__webglFramebuffer=[];for(let t=0;t<6;t++)if(i.mipmaps.length>0){s.__webglFramebuffer[t]=[];for(let n=0;n<i.mipmaps.length;n++)s.__webglFramebuffer[t][n]=e.createFramebuffer()}else s.__webglFramebuffer[t]=e.createFramebuffer()}else{if(i.mipmaps.length>0){s.__webglFramebuffer=[];for(let t=0;t<i.mipmaps.length;t++)s.__webglFramebuffer[t]=e.createFramebuffer()}else s.__webglFramebuffer=e.createFramebuffer();if(d)for(let t=0,n=l.length;t<n;t++){let n=r.get(l[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),o.memory.textures++)}if(t.samples>0&&Oe(t)===!1){s.__webglMultisampledFramebuffer=e.createFramebuffer(),s.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,s.__webglMultisampledFramebuffer);for(let n=0;n<l.length;n++){let r=l[n];s.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,s.__webglColorRenderbuffer[n]);let i=a.convert(r.format,r.colorSpace),o=a.convert(r.type),c=S(r.internalFormat,i,o,r.normalized,r.colorSpace,t.isXRRenderTarget===!0),u=De(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,u,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,s.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(s.__webglDepthRenderbuffer=e.createRenderbuffer(),Se(s.__webglDepthRenderbuffer,t,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(u){n.bindTexture(e.TEXTURE_CUBE_MAP,c.__webglTexture),he(e.TEXTURE_CUBE_MAP,i);for(let n=0;n<6;n++)if(i.mipmaps.length>0)for(let r=0;r<i.mipmaps.length;r++)xe(s.__webglFramebuffer[n][r],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,r);else xe(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0);y(i)?b(e.TEXTURE_CUBE_MAP):i.mipmaps.length>0&&e.texParameteri(e.TEXTURE_CUBE_MAP,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}else if(d){for(let i=0,a=l.length;i<a;i++){let a=l[i],o=r.get(a),c=e.TEXTURE_2D;(t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(c=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(c,o.__webglTexture),he(c,a),xe(s.__webglFramebuffer,t,a,e.COLOR_ATTACHMENT0+i,c,0),y(a)&&b(c)}n.unbindTexture()}else{let r=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(r=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(r,c.__webglTexture),he(r,i),i.mipmaps.length>0)for(let n=0;n<i.mipmaps.length;n++)xe(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,r,n);else xe(s.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0,r,0);y(i)?b(r):i.mipmaps.length>0&&e.texParameteri(r,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}t.depthBuffer&&we(t)},this.updateRenderTargetMipmap=function(e){let t=e.textures;for(let i=0,a=t.length;i<a;i++){let a=t[i];if(y(a)&&a.mipmapsAutoUpdate===!0){let t=x(e),i=r.get(a).__webglTexture;n.bindTexture(t,i),b(t),n.unbindTexture()}}},this.updateMultisampleRenderTarget=function(t){if(t.samples>0){if(Oe(t)===!1){let i=t.textures,a=t.width,o=t.height,s=e.COLOR_BUFFER_BIT,l=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,u=r.get(t),d=i.length>1;if(d)for(let t=0;t<i.length;t++)n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,u.__webglMultisampledFramebuffer),t.texture.mipmaps.length>0?n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer[0]):n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer);for(let n=0;n<i.length;n++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(s|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(s|=e.STENCIL_BUFFER_BIT)),d){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,u.__webglColorRenderbuffer[n]);let t=r.get(i[n]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,a,o,0,0,a,o,s,e.NEAREST),c===!0&&(Ee.length=0,Ee.push(e.COLOR_ATTACHMENT0+n),t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&Ee.push(l),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,Ee))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),d)for(let t=0;t<i.length;t++){n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,u.__webglColorRenderbuffer[t]);let a=r.get(i[t]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,a,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&c){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}},this.setupDepthRenderbuffer=we,this.setupFrameBufferTexture=xe,this.useMultisampledRTT=Oe,this.dispose=function(){for(let e of m){let t=e.deref();t!==void 0&&(t.isRenderTarget===!0?A(t):k(t))}m.clear(),d.clear()}}function gl(e,t){function n(n,r=``){let i,a=on.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if(i=t.get(`WEBGL_compressed_texture_s3tc_srgb`),i!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if(i=t.get(`WEBGL_compressed_texture_s3tc`),i!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if(i=t.get(`WEBGL_compressed_texture_pvrtc`),i!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if(i=t.get(`WEBGL_compressed_texture_etc`),i!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if(i=t.get(`WEBGL_compressed_texture_astc`),i!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if(i=t.get(`EXT_texture_compression_bptc`),i!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if(i=t.get(`EXT_texture_compression_rgtc`),i!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}return{convert:n}}var _l=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,vl=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,yl=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new Gi(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new ua({vertexShader:_l,fragmentShader:vl,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new B(new Qi(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},bl=class extends Rt{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,l=null,u=null,d=null,f=null,p=null,m=typeof XRWebGLBinding<`u`,h=new yl,g={},_=t.getContextAttributes(),v=null,y=null,b=[],x=[],S=new Xt,C=null,w=null,T=new qa;T.viewport=new _n;let E=new qa;E.viewport=new _n;let D=[T,E],O=new no,k=null,A=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=b[e];return t===void 0&&(t=new Zn,b[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=b[e];return t===void 0&&(t=new Zn,b[e]=t),t.getGripSpace()},this.getHand=function(e){let t=b[e];return t===void 0&&(t=new Zn,b[e]=t),t.getHandSpace()};function j(e){let t=x.indexOf(e.inputSource);if(t===-1)return;let n=b[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function M(){r.removeEventListener(`select`,j),r.removeEventListener(`selectstart`,j),r.removeEventListener(`selectend`,j),r.removeEventListener(`squeeze`,j),r.removeEventListener(`squeezestart`,j),r.removeEventListener(`squeezeend`,j),r.removeEventListener(`end`,M),r.removeEventListener(`inputsourceschange`,N);for(let e=0;e<b.length;e++){let t=x[e];t!==null&&(x[e]=null,b[e].disconnect(t))}k=null,A=null,h.reset();for(let e in g)delete g[e];if(e.setRenderTarget(v),f=null,d=null,u=null,r=null,y=null,re.stop(),n.isPresenting=!1,e.setPixelRatio(C),e.setSize(S.width,S.height,!1),w!==null){let e=w.camera;e.fov=w.fov,e.zoom=w.zoom,e.updateProjectionMatrix(),w=null}n.dispatchEvent({type:`sessionend`})}this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&Nt(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&Nt(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return d===null?f:d},this.getBinding=function(){return u===null&&m&&(u=new XRWebGLBinding(r,t)),u},this.getFrame=function(){return p},this.getSession=function(){return r},this.setSession=async function(l){if(r=l,r!==null){if(v=e.getRenderTarget(),r.addEventListener(`select`,j),r.addEventListener(`selectstart`,j),r.addEventListener(`selectend`,j),r.addEventListener(`squeeze`,j),r.addEventListener(`squeezestart`,j),r.addEventListener(`squeezeend`,j),r.addEventListener(`end`,M),r.addEventListener(`inputsourceschange`,N),_.xrCompatible!==!0&&await t.makeXRCompatible(),C=e.getPixelRatio(),e.getSize(S),m&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,o=null;_.depth&&(o=_.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=_.stencil?Te:we,a=_.stencil?ve:pe);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};u=this.getBinding(),d=u.createProjectionLayer(s),r.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),y=new yn(d.textureWidth,d.textureHeight,{format:Ce,type:ce,depthTexture:new Ui(d.textureWidth,d.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:_.stencil,colorSpace:e.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let n={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:i};f=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),y=new yn(f.framebufferWidth,f.framebufferHeight,{format:Ce,type:ce,colorSpace:e.outputColorSpace,stencilBuffer:_.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),re.setContext(r),re.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return h.getDepthTexture()};function N(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=x.indexOf(n);r>=0&&(x[r]=null,b[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=x.indexOf(n);if(r===-1){for(let e=0;e<b.length;e++)if(e>=x.length){x.push(n),r=e;break}else if(x[e]===null){x[e]=n,r=e;break}if(r===-1)break}let i=b[r];i&&i.connect(n)}}function ee(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;h.texture!==null&&(h.depthNear>0&&(t=h.depthNear),h.depthFar>0&&(n=h.depthFar)),O.near=E.near=T.near=t,O.far=E.far=T.far=n,(k!==O.near||A!==O.far)&&(r.updateRenderState({depthNear:O.near,depthFar:O.far}),k=O.near,A=O.far),O.layers.mask=e.layers.mask|6,T.layers.mask=O.layers.mask&-5,E.layers.mask=O.layers.mask&-3;let i=e.parent,a=O.cameras;ee(O,i);for(let e=0;e<a.length;e++)ee(a[e],i);O.projectionMatrix.copy(T.projectionMatrix),O.projectionMatrixInverse.copy(T.projectionMatrixInverse),w===null&&e.isPerspectiveCamera&&(w={camera:e,fov:e.fov,zoom:e.zoom}),te(e,O,i)};function te(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=Vt*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}this.getCamera=function(){return O},this.getFoveation=function(){if(d!==null||f!==null)return s},this.setFoveation=function(e){s=e,d!==null&&(d.fixedFoveation=e),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=e)},this.hasDepthSensing=function(){return h.texture!==null},this.getDepthSensingMesh=function(){return h.getMesh(O)},this.getCameraTexture=function(e){return g[e]};let ne=null;function P(t,i){if(l=i.getViewerPose(c||a),p=i,l!==null){let t=l.views;f!==null&&(e.setRenderTargetFramebuffer(y,f.framebuffer),e.setRenderTarget(y));let i=!1;t.length!==O.cameras.length&&(O.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(f!==null)a=f.getViewport(r);else{let t=u.getViewSubImage(d,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(y,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(y))}let o=D[n];o===void 0&&(o=new qa,o.layers.enable(n),o.viewport=new _n,D[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(O.matrix.copy(o.matrix),O.matrix.decompose(O.position,O.quaternion,O.scale)),i===!0&&O.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&m){u=n.getBinding();let e=u.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&h.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&m){e.state.unbindTexture(),u=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=g[n];e||(e=new Gi,g[n]=e);let t=u.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<b.length;e++){let t=x[e],n=b[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}ne&&ne(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),p=null}let re=new vo;re.setAnimationLoop(P),this.setAnimationLoop=function(e){ne=e},this.dispose=function(){}}},xl=new Sn,Sl=new en;Sl.set(-1,0,0,0,1,0,0,0,1);function Cl(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(t,n){n.color.getRGB(t.fogColor.value,oa(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)}function i(e,t,n,r,i){t.isNodeMaterial?t.uniformsNeedUpdate=!1:t.isMeshBasicMaterial?a(e,t):t.isMeshLambertMaterial?(a(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshToonMaterial?(a(e,t),d(e,t)):t.isMeshPhongMaterial?(a(e,t),u(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshStandardMaterial?(a(e,t),f(e,t),t.isMeshPhysicalMaterial&&p(e,t,i)):t.isMeshMatcapMaterial?(a(e,t),m(e,t)):t.isMeshDepthMaterial?a(e,t):t.isMeshDistanceMaterial?(a(e,t),h(e,t)):t.isMeshNormalMaterial?a(e,t):t.isLineBasicMaterial?(o(e,t),t.isLineDashedMaterial&&s(e,t)):t.isPointsMaterial?c(e,t,n,r):t.isSpriteMaterial?l(e,t):t.isShadowMaterial?(e.color.value.copy(t.color),e.opacity.value=t.opacity):t.isShaderMaterial&&(t.uniformsNeedUpdate=!1)}function a(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(xl.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(Sl),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}function o(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}function s(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}function c(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function l(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function u(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}function d(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}function f(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}function p(e,t,r){e.ior.value=t.ior,t.diffuseRoughness>0&&(e.diffuseRoughness.value=t.diffuseRoughness,t.diffuseRoughnessMap&&(e.diffuseRoughnessMap.value=t.diffuseRoughnessMap,n(t.diffuseRoughnessMap,e.diffuseRoughnessMapTransform))),t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessMinimum,e.iridescenceThicknessMaximum.value=t.iridescenceThicknessMaximum,t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}function m(e,t){t.matcap&&(e.matcap.value=t.matcap)}function h(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}return{refreshFogUniforms:r,refreshMaterialUniforms:i}}function wl(e,t,n,r){let i={},a={};function o(e,t){let n=t.program;r.uniformBlockBinding(e,n,i[e.id])}function s(e,n){let o=i[e.id];o===void 0&&(m(e),o=c(e),i[e.id]=o,e.addEventListener(`dispose`,g));let s=n.program;r.updateUBOMapping(e,s);let u=t.render.frame;a[e.id]!==u&&(l(e),a[e.id]=u)}function c(t){let n=e.createBuffer(),r=t.__size,i=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,n),e.bufferData(e.UNIFORM_BUFFER,r,i),e.bindBuffer(e.UNIFORM_BUFFER,null),n}function l(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)u(t[n],e,n,a);else u(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}function u(t,n,r,i){if(f(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=h(i,!0);d(i,t.__data,e),e+=a.storage/Float32Array.BYTES_PER_ELEMENT}}else d(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function d(e,t,n){typeof e==`number`||typeof e==`boolean`?t[n]=e:e.isMatrix3?(t[n]=e.elements[0],t[n+1]=e.elements[1],t[n+2]=e.elements[2],t[n+3]=0,t[n+4]=e.elements[3],t[n+5]=e.elements[4],t[n+6]=e.elements[5],t[n+7]=0,t[n+8]=e.elements[6],t[n+9]=e.elements[7],t[n+10]=e.elements[8],t[n+11]=0):ArrayBuffer.isView(e)?t.set(e.subarray(0,t.length-n),n):e.toArray(t,n)}function f(e,t,n,r){let i=e.value,a=t+`_`+n;if(Array.isArray(i)){r[a]===void 0&&(r[a]=[]);let e=r[a],t=!1;for(let n=0;n<i.length;n++)p(i[n],e,n)===!0&&(t=!0);return t}return p(i,r,a)}function p(e,t,n){if(t[n]===void 0)return t[n]=typeof e==`number`||typeof e==`boolean`?e:ArrayBuffer.isView(e)?e.slice():e.clone(),!0;{let r=t[n];if(typeof e==`number`||typeof e==`boolean`){if(r!==e)return t[n]=e,!0}else if(ArrayBuffer.isView(e))return!0;else if(r.equals(e)===!1)return r.copy(e),!0}return!1}function m(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let i=0,a=r.length;i<a;i++){let a=r[i],o=Array.isArray(a.value)?a.value:[a.value],s=Array.isArray(t[e])||Array.isArray(a.value),c=n;for(let e=0,t=o.length;e<t;e++){let t=h(o[e],s),r=n%16,i=r%t.boundary,a=r+i;n+=i,a!==0&&16-a<t.storage&&(n+=16-a),e===0&&(c=n),n+=t.storage}a.__data=new(a.type===`int`?Int32Array:a.type===`uint`?Uint32Array:Float32Array)((n-c)/Float32Array.BYTES_PER_ELEMENT),a.__offset=c}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function h(e,t){let n={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(n.boundary=4,n.storage=4):e.isVector2?(n.boundary=8,n.storage=8):e.isVector3||e.isColor?(n.boundary=16,n.storage=12):e.isVector4?(n.boundary=16,n.storage=16):e.isMatrix3?(n.boundary=16,n.storage=48):e.isMatrix4?(n.boundary=16,n.storage=64):e.isTexture?Nt(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(n.boundary=16,n.storage=e.byteLength):Nt(`WebGLRenderer: Unsupported uniform value type.`,e),t===!0&&(n.boundary=16,n.storage=Math.ceil(n.storage/16)*16),n}function g(t){let n=t.target;n.removeEventListener(`dispose`,g),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}function _(){for(let t in i)e.deleteBuffer(i[t]);i={},a={}}return{bind:o,update:s,dispose:_}}var Tl=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),El=null;function Dl(){return El===null&&(El=new wi(Tl,16,16,Oe,he),El.name=`DFG_LUT`,El.minFilter=ae,El.magFilter=ae,El.wrapS=te,El.wrapT=te,El.generateMipmaps=!1,El.needsUpdate=!0),El}var Ol=class{constructor(e={}){let{canvas:t=kt(),context:n=null,depth:r=!0,stencil:i=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:s=!0,preserveDrawingBuffer:c=!1,powerPreference:l=`default`,failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=ce}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);p=n.getContextAttributes().alpha}else p=a;let m=f,h=new Set([Ae,ke,De]),g=new Set([ce,pe,de,ve,ge,_e]),_=new Uint32Array(4),v=new Int32Array(4),y={textures:[],min:[],max:[],resolution:[]},b=null,x=null,S=[],C=[],w=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let T=this,E=!1,D=null,O=null,k=null,A=null;this._outputColorSpace=yt;let j=0,M=0,N=null,ee=-1,te=null,ne=new _n,P=new _n,re=null,ie=new nr(0),ae=0,oe=t.width,le=t.height,ue=1,fe=null,me=null,ye=new _n(0,0,oe,le),be=new _n(0,0,oe,le),xe=!1,Se=new Oi,Ce=new Ai,we=!1,Te=!1,Ee=new Sn,Oe=new L,je=new _n,Me={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Ne=!1;function Pe(){return N===null?ue:1}let F=n;function Fe(e,n){return t.getContext(e,n)}let Ie,Le,I,Re,ze,Be,Ve,He,Ue,We,Ge,Ke,qe,Je,Ye,Xe,Ze,Qe,$e,et,tt,nt,rt;try{let e={alpha:!0,depth:r,stencil:i,antialias:o,premultipliedAlpha:s,preserveDrawingBuffer:c,powerPreference:l,failIfMajorPerformanceCaveat:u};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r187`),t.addEventListener(`webglcontextlost`,ot,!1),t.addEventListener(`webglcontextrestored`,st,!1),t.addEventListener(`webglcontextcreationerror`,ct,!1),F===null){let t=`webgl2`;if(F=Fe(t,e),F===null)throw Fe(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}it()}catch(e){throw t.removeEventListener(`webglcontextlost`,ot,!1),t.removeEventListener(`webglcontextrestored`,st,!1),t.removeEventListener(`webglcontextcreationerror`,ct,!1),Pt(`WebGLRenderer: `+e.message),e}function it(){Ie=new Jo(F),Ie.init(),tt=new gl(F,Ie),Le=new Oo(F,Ie,e,tt),I=new ml(F,Ie),Le.reversedDepthBuffer&&d&&I.buffers.depth.setReversed(!0),O=F.createFramebuffer(),k=F.createFramebuffer(),A=F.createFramebuffer(),Re=new Zo(F),ze=new Jc,Be=new hl(F,Ie,I,ze,Le,tt,Re),Ve=new qo(T),He=new yo(F),nt=new Eo(F,He),Ue=new Yo(F,He,Re,nt),We=new $o(F,Ue,He,nt,Re),Qe=new Qo(F,Le,Be),Ye=new ko(ze),Ge=new qc(T,Ve,Ie,Le,nt,Ye),Ke=new Cl(T,ze),qe=new Qc,Je=new al(Ie),Ze=new To(T,Ve,I,We,p,s),Xe=new pl(T,We,Le),rt=new wl(F,Re,Le,I),$e=new Do(F,Ie,Re),et=new Xo(F,Ie,Re),Re.programs=Ge.programs,T.capabilities=Le,T.extensions=Ie,T.properties=ze,T.renderLists=qe,T.shadowMap=Xe,T.state=I,T.info=Re}m!==1009&&(w=new ts(m,t.width,t.height,o,r,i));let at=new bl(T,F);this.xr=at,this.getContext=function(){return F},this.getContextAttributes=function(){return F.getContextAttributes()},this.forceContextLoss=function(){let e=Ie.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=Ie.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return ue},this.setPixelRatio=function(e){e!==void 0&&(ue=e,this.setSize(oe,le,!1))},this.getSize=function(e){return e.set(oe,le)},this.setSize=function(e,n,r=!0){at.isPresenting?Nt(`WebGLRenderer: Can't change size while VR device is presenting.`):(oe=e,le=n,t.width=Math.floor(e*ue),t.height=Math.floor(n*ue),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),w!==null&&w.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(oe*ue,le*ue).floor()},this.setDrawingBufferSize=function(e,n,r){oe=e,le=n,ue=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(m===1009)Pt(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){Nt(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}w.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(ne)},this.getViewport=function(e){return e.copy(ye)},this.setViewport=function(e,t,n,r){e.isVector4?ye.set(e.x,e.y,e.z,e.w):ye.set(e,t,n,r),I.viewport(ne.copy(ye).multiplyScalar(Pe()).round())},this.getScissor=function(e){return e.copy(be)},this.setScissor=function(e,t,n,r){e.isVector4?be.set(e.x,e.y,e.z,e.w):be.set(e,t,n,r),I.scissor(P.copy(be).multiplyScalar(Pe()).round())},this.getScissorTest=function(){return xe},this.setScissorTest=function(e){I.setScissorTest(xe=e)},this.setOpaqueSort=function(e){fe=e},this.setTransparentSort=function(e){me=e},this.getClearColor=function(e){return e.copy(Ze.getClearColor())},this.setClearColor=function(){Ze.setClearColor(...arguments)},this.getClearAlpha=function(){return Ze.getClearAlpha()},this.setClearAlpha=function(){Ze.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(N!==null){let t=N.texture.format;e=h.has(t)}if(e){let e=N.texture.type,t=g.has(e),n=Ze.getClearColor(),r=Ze.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(_[0]=i,_[1]=a,_[2]=o,_[3]=r,F.clearBufferuiv(F.COLOR,0,_)):(v[0]=i,v[1]=a,v[2]=o,v[3]=r,F.clearBufferiv(F.COLOR,0,v))}else r|=F.COLOR_BUFFER_BIT}t&&(r|=F.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=F.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(0xffffffff)),r!==0&&F.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),D=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,ot,!1),t.removeEventListener(`webglcontextrestored`,st,!1),t.removeEventListener(`webglcontextcreationerror`,ct,!1),Ze.dispose(),qe.dispose(),Je.dispose(),Be.dispose(),ze.dispose(),Ve.dispose(),We.dispose(),Ue.dispose(),nt.dispose(),rt.dispose(),Ge.dispose(),at.dispose(),at.removeEventListener(`sessionstart`,ht),at.removeEventListener(`sessionend`,gt),_t.stop()};function ot(e){e.preventDefault(),jt(`WebGLRenderer: Context Lost.`),E=!0}function st(){jt(`WebGLRenderer: Context Restored.`),E=!1;let e=Re.autoReset,t=Xe.enabled,n=Xe.autoUpdate,r=Xe.needsUpdate,i=Xe.type;it(),Re.autoReset=e,Xe.enabled=t,Xe.autoUpdate=n,Xe.needsUpdate=r,Xe.type=i}function ct(e){Pt(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function lt(e){let t=e.target;t.removeEventListener(`dispose`,lt),ut(t)}function ut(e){dt(e),ze.remove(e)}function dt(e){let t=ze.get(e).programs;t!==void 0&&(t.forEach(function(e){Ge.releaseProgram(e)}),e.isShaderMaterial&&Ge.releaseShaderCache(e))}this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=Me);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,s=Mt(e,t,n,r,i);I.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if(c=Ue.getWireframeAttribute(n),c===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;nt.setup(i,r,s,n,c);let h,g=$e;if(c!==null&&(h=He.get(c),g=et,g.setIndex(h)),i.isMesh)r.wireframe===!0?(I.setLineWidth(r.wireframeLinewidth*Pe()),g.setMode(F.LINES)):g.setMode(F.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),I.setLineWidth(e*Pe()),i.isLineSegments?g.setMode(F.LINES):i.isLineLoop?g.setMode(F.LINE_LOOP):g.setMode(F.LINE_STRIP)}else i.isPoints?g.setMode(F.POINTS):i.isSprite&&g.setMode(F.TRIANGLES);if(i.isBatchedMesh){if(Ie.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?He.get(c).bytesPerElement:1,o=ze.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(F,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)};function ft(e,t,n,r){D!==null&&e.isNodeMaterial&&D.setObject(r,e),we===!0&&Ye.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,Et(e,t,r),e.side=0,e.needsUpdate=!0,Et(e,t,r),e.side=2):Et(e,t,r)}this.compile=function(e,t,n=null){n===null&&(n=e),D!==null&&D.renderStart(e,t,n),x=Je.get(n),x.init(t),C.push(x),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(x.pushLight(e),e.castShadow&&x.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(x.pushLight(e),e.castShadow&&x.pushShadow(e))}),x.setupLights(),D!==null&&D.updateLights(x.state.lightsArray),Te=this.localClippingEnabled,we=Ye.init(this.clippingPlanes,Te),we===!0&&Ye.setGlobalState(this.clippingPlanes,t),D!==null&&Xe.render(x.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];ft(o,n,t,e),r.add(o)}else ft(i,n,t,e),r.add(i)}}),x=C.pop(),D!==null&&D.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=ze.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}Ie.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let pt=null;function mt(e){pt&&pt(e)}function ht(){_t.stop()}function gt(){_t.start()}let _t=new vo;_t.setAnimationLoop(mt),typeof self<`u`&&_t.setContext(self),this.setAnimationLoop=function(e){pt=e,at.setAnimationLoop(e),e===null?_t.stop():_t.start()},at.addEventListener(`sessionstart`,ht),at.addEventListener(`sessionend`,gt),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){Pt(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(E===!0)return;D!==null&&D.renderStart(e,t);let n=at.enabled===!0&&at.isPresenting===!0,r=w!==null&&(N===null||n)&&w.begin(T,N);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),at.enabled===!0&&at.isPresenting===!0&&(w===null||w.isCompositing()===!1)&&(at.cameraAutoUpdate===!0&&at.updateCamera(t),t=at.getCamera()),e.isScene===!0&&e.onBeforeRender(T,e,t,N),x=Je.get(e,C.length),x.init(t),x.state.textureUnits=Be.getTextureUnits(),C.push(x),Ee.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),t.isArrayCamera?Ce.setFromArrayCamera(t):Se.setFromProjectionMatrix(Ee,Tt,t.reversedDepth),Te=this.localClippingEnabled,we=Ye.init(this.clippingPlanes,Te),b=qe.get(e,S.length),b.init(),S.push(b),this.info.render.frame++,at.enabled===!0&&at.isPresenting===!0){let e=T.xr.getDepthSensingMesh();e!==null&&vt(e,t,-1/0,T.sortObjects)}vt(e,t,0,T.sortObjects),b.finish(),D!==null&&D.updateLights(x.state.lightsArray),T.sortObjects===!0&&b.sort(fe,me),Ne=at.enabled===!1||at.isPresenting===!1||at.hasDepthSensing()===!1,Ne&&Ze.addToRenderList(b,e),this.info.autoReset===!0&&this.info.reset(),we===!0&&Ye.beginShadows();let i=x.state.shadowsArray;if(Xe.render(i,e,t),we===!0&&Ye.endShadows(),(r&&w.hasRenderPass())===!1){let n=b.opaque,r=b.transmissive;if(x.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++)xt(n,r,e,i[t]);Ne&&Ze.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];bt(b,e,n,n.viewport)}}else r.length>0&&xt(n,r,e,t),Ne&&Ze.render(e),bt(b,e,t)}N!==null&&M===0&&(Be.updateMultisampleRenderTarget(N),Be.updateRenderTargetMipmap(N)),r&&w.end(T),e.isScene===!0&&e.onAfterRender(T,e,t),nt.resetDefaultState(),ee=-1,te=null,C.pop(),C.length>0?(x=C[C.length-1],Be.setTextureUnits(x.state.textureUnits),we===!0&&Ye.setGlobalState(T.clippingPlanes,x.state.camera)):x=null,S.pop(),b=S.length>0?S[S.length-1]:null,D!==null&&D.renderEnd()};function vt(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)x.pushLight(e),e.castShadow&&x.pushShadow(e);else if(e.isSprite){let i=t.isArrayCamera?Ce:Se;if(!e.frustumCulled||e.intersectsFrustum(i)){r&&je.setFromMatrixPosition(e.matrixWorld).applyMatrix4(Ee);let i=We.update(e),a=e.material;a.visible&&b.push(e,i,a,n,je.z,null,t)}}else if(e.isMesh||e.isLine||e.isPoints){let i=t.isArrayCamera?Ce:Se;if(!e.frustumCulled||e.intersectsFrustum(i)){let i=We.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),je.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),je.copy(e.boundingSphere.center)),je.applyMatrix4(e.matrixWorld).applyMatrix4(Ee)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&b.push(e,i,c,n,je.z,s,t)}}else a.visible&&b.push(e,i,a,n,je.z,null,t)}}}let i=e.children;for(let e=0,a=i.length;e<a;e++)vt(i[e],t,n,r)}function bt(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;x.setupLightsView(n),we===!0&&Ye.setGlobalState(T.clippingPlanes,n),r&&I.viewport(ne.copy(r)),i.length>0&&St(i,t,n),a.length>0&&St(a,t,n),o.length>0&&St(o,t,n),I.buffers.depth.setTest(!0),I.buffers.depth.setMask(!0),I.buffers.color.setMask(!0),I.setPolygonOffset(!1)}function xt(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(x.state.transmissionRenderTarget[r.id]===void 0){let e=Ie.has(`EXT_color_buffer_half_float`)||Ie.has(`EXT_color_buffer_float`);x.state.transmissionRenderTarget[r.id]=new yn(1,1,{generateMipmaps:!0,type:e?he:ce,minFilter:se,samples:Math.max(4,Le.samples),stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:on.workingColorSpace})}let a=x.state.transmissionRenderTarget[r.id],o=r.viewport||ne;a.setSize(o.z*T.transmissionResolutionScale,o.w*T.transmissionResolutionScale);let s=T.getRenderTarget(),c=T.getActiveCubeFace(),l=T.getActiveMipmapLevel();T.setRenderTarget(a),T.getClearColor(ie),ae=T.getClearAlpha(),ae<1&&T.setClearColor(0xffffff,.5),T.clear(),Ne&&Ze.render(n);let u=T.toneMapping;T.toneMapping=0;let d=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),x.setupLightsView(r),we===!0&&Ye.setGlobalState(T.clippingPlanes,r),St(e,n,r),Be.updateMultisampleRenderTarget(a),Be.updateRenderTargetMipmap(a),Ie.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,Ct(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(Be.updateMultisampleRenderTarget(a),Be.updateRenderTargetMipmap(a))}T.setRenderTarget(s,c,l),T.setClearColor(ie,ae),d!==void 0&&(r.viewport=d),T.toneMapping=u}function St(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&Ct(o,t,n,s,l,c)}}function Ct(e,t,n,r,i,a){D!==null&&i.isNodeMaterial&&D.setObject(e,i),e.onBeforeRender(T,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(T,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,T.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,T.renderBufferDirect(n,t,r,i,e,a),i.side=2):T.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(T,t,n,r,i,a)}function wt(e){let t=0;for(let n of e)n.texture!==null&&t++;return t}function Et(e,t,n){t.isScene!==!0&&(t=Me);let r=ze.get(e),i=x.state.lights,a=x.state.shadowsArray,o=i.state.version,s=Ge.getParameters(e,i.state,a,t,n,x.state.lightProbeGridArray),c=Ge.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=Ve.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,lt),l=new Map,r.programs=l,r.programVariants=new Map);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return At(e,s),d}else s.uniforms=Ge.getUniforms(e),D!==null&&e.isNodeMaterial&&D.build(e,n,s),e.onBeforeCompile(s,T),d=Ge.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=Ye.uniform),At(e,s),r.needsLights=Lt(e),r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.lightProbe.value=i.state.probe,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.numLightProbeGrids=wt(x.state.lightProbeGridArray),r.currentProgram=d,r.uniformsList=null,d}function Dt(e,t,n,r,i){let a=ze.get(e),o=a.currentProgram.id+`,`+r+`,`+i,s=a.programVariants.get(o);return s===void 0?(s=Et(e,t,n),a.programVariants.set(o,s)):(a.currentProgram=s,a.uniformsList=null,a.outputColorSpace=r,a.toneMapping=i),s}function Ot(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=uc.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function At(e,t){let n=ze.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function Mt(e,t,n,r,i){t.isScene!==!0&&(t=Me),Be.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,s=N===null?T.outputColorSpace:N.isXRRenderTarget===!0?N.texture.colorSpace:on.workingColorSpace,c=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,l=Ve.get(r.envMap||o,c),u=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,d=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),f=!!n.morphAttributes.position,p=!!n.morphAttributes.normal,m=!!n.morphAttributes.color,h=0;r.toneMapped&&(N===null||N.isXRRenderTarget===!0)&&(h=T.toneMapping);let g=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=g===void 0?0:g.length,v=ze.get(r),b=x.state.lights;if(we===!0&&(Te===!0||e!==te)){let t=e===te&&r.id===ee;Ye.setState(r,e,t)}let S=!1,C=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==b.state.version||i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?S=!0:v.envMap===l?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==Ye.numPlanes||v.numIntersection!==Ye.numIntersection)?S=!0:v.vertexAlphas===u&&v.vertexTangents===d&&v.morphTargets===f&&v.morphNormals===p&&v.morphColors===m&&v.morphTargetsCount===_&&v.numLightProbeGrids===wt(x.state.lightProbeGridArray)?(v.outputColorSpace!==s||v.toneMapping!==h)&&(C=!0):S=!0:S=!0:(S=!0,v.__version=r.version);let w=v.currentProgram;(S===!0||C===!0)&&(w=C===!0?Dt(r,t,i,s,h):Et(r,t,i),D&&r.isNodeMaterial&&D.onUpdateProgram(r,w,v));let E=!1,O=!1,k=!1,A=w.getUniforms(),j=v.uniforms;if(I.useProgram(w.program)&&(E=!0,O=!0,k=!0),r.id!==ee&&(ee=r.id,O=!0),E||te!==e){I.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),A.setValue(F,`projectionMatrix`,e.projectionMatrix),A.setValue(F,`viewMatrix`,e.matrixWorldInverse);let t=A.map.cameraPosition;t!==void 0&&t.setValue(F,Oe.setFromMatrixPosition(e.matrixWorld)),Le.logarithmicDepthBuffer&&A.setValue(F,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&A.setValue(F,`isOrthographic`,e.isOrthographicCamera===!0),te!==e&&(te=e,O=!0,k=!0)}if(v.needsLights&&(b.state.sunShadowMap.length>0&&A.setValue(F,`sunShadowMap`,b.state.sunShadowMap,Be),b.state.directionalShadowMap.length>0&&A.setValue(F,`directionalShadowMap`,b.state.directionalShadowMap,Be),b.state.spotShadowMap.length>0&&A.setValue(F,`spotShadowMap`,b.state.spotShadowMap,Be),b.state.pointShadowMap.length>0&&A.setValue(F,`pointShadowMap`,b.state.pointShadowMap,Be)),i.isSkinnedMesh){A.setOptional(F,i,`bindMatrix`),A.setOptional(F,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),A.setValue(F,`boneTexture`,e.boneTexture,Be))}i.isBatchedMesh&&(A.setOptional(F,i,`batchingTexture`),A.setValue(F,`batchingTexture`,i._matricesTexture,Be),A.setOptional(F,i,`batchingIdTexture`),A.setValue(F,`batchingIdTexture`,i._indirectTexture,Be),A.setOptional(F,i,`batchingColorTexture`),i._colorsTexture!==null&&A.setValue(F,`batchingColorTexture`,i._colorsTexture,Be));let M=n.morphAttributes;if((M.position!==void 0||M.normal!==void 0||M.color!==void 0)&&Qe.update(i,n,w),(O||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,A.setValue(F,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(j.envMapIntensity.value=t.environmentIntensity),j.dfgLUT!==void 0&&(j.dfgLUT.value=Dl()),O){if(A.setValue(F,`toneMappingExposure`,T.toneMappingExposure),v.needsLights&&Ft(j,k),a&&r.fog===!0&&Ke.refreshFogUniforms(j,a),Ke.refreshMaterialUniforms(j,r,ue,le,x.state.transmissionRenderTarget[e.id]),v.needsLights&&v.numLightProbeGrids>0){let e=y,t=0;for(let n of x.state.lightProbeGridArray)n.texture!==null&&(e.textures[t]=n.texture,e.min[t]=n.boundingBox.min,e.max[t]=n.boundingBox.max,e.resolution[t]=n.resolution,t++);for(let n in e)e[n].length=t;j.probesSH.value=e.textures,j.probesMin.value=e.min,j.probesMax.value=e.max,j.probesResolution.value=e.resolution}uc.upload(F,Ot(v),j,Be)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(uc.upload(F,Ot(v),j,Be),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&A.setValue(F,`center`,i.center),A.setValue(F,`modelViewMatrix`,i.modelViewMatrix),A.setValue(F,`normalMatrix`,i.normalMatrix),A.setValue(F,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];rt.update(n,w),rt.bind(n,w)}}return w}function Ft(e,t){e.ambientLightColor.needsUpdate=t,e.lightProbe.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}function Lt(e){return e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0}this.getActiveCubeFace=function(){return j},this.getActiveMipmapLevel=function(){return M},this.getRenderTarget=function(){return N},this.setRenderTargetTextures=function(e,t,n){let r=ze.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),ze.get(e.texture).__webglTexture=t,ze.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=ze.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){N=e,j=t,M=n;let r=null,i=!1,a=!1;if(e){let o=ze.get(e);if(o.__useDefaultFramebuffer!==void 0){I.bindFramebuffer(F.FRAMEBUFFER,o.__webglFramebuffer),ne.copy(e.viewport),P.copy(e.scissor),re=e.scissorTest,I.viewport(ne),I.scissor(P),I.setScissorTest(re),ee=-1;return}if(o.__webglFramebuffer===void 0)Be.setupRenderTarget(e);else if(o.__hasExternalTextures)Be.rebindTextures(e,ze.get(e.texture).__webglTexture,ze.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&ze.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);Be.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=ze.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&Be.useMultisampledRTT(e)===!1?ze.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,ne.copy(e.viewport),P.copy(e.scissor),re=e.scissorTest}else ne.copy(ye).multiplyScalar(ue).floor(),P.copy(be).multiplyScalar(ue).floor(),re=xe;if(n!==0&&(r=O),I.bindFramebuffer(F.FRAMEBUFFER,r)&&I.drawBuffers(e,r),I.viewport(ne),I.scissor(P),I.setScissorTest(re),i){let r=ze.get(e.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a){let r=t;for(let t=0;t<e.textures.length;t++){let i=ze.get(e.textures[t]);F.framebufferTextureLayer(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0+t,i.__webglTexture,n,r)}}else if(e!==null&&n!==0){let t=ze.get(e.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,t.__webglTexture,n)}ee=-1};function Rt(e){let t=ze.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=Le.textureFormatReadable(e.format),t.__typeReadable=Le.textureTypeReadable(e.type)),t}this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){Pt(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=ze.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){I.bindFramebuffer(F.FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+s);let u=Rt(o);if(u.__formatReadable===!1){Pt(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){Pt(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&F.readPixels(t,n,r,i,tt.convert(c),tt.convert(l),a)}finally{let e=N===null?null:ze.get(N).__webglFramebuffer;I.bindFramebuffer(F.FRAMEBUFFER,e)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=ze.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){I.bindFramebuffer(F.FRAMEBUFFER,c);let o=e.textures[s],l=o.format,u=o.type;e.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+s);let d=Rt(o);if(d.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(d.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let f=F.createBuffer();F.bindBuffer(F.PIXEL_PACK_BUFFER,f),F.bufferData(F.PIXEL_PACK_BUFFER,a.byteLength,F.STREAM_READ),F.readPixels(t,n,r,i,tt.convert(l),tt.convert(u),0),F.bindBuffer(F.PIXEL_PACK_BUFFER,null);let p=N===null?null:ze.get(N).__webglFramebuffer;I.bindFramebuffer(F.FRAMEBUFFER,p);let m=F.fenceSync(F.SYNC_GPU_COMMANDS_COMPLETE,0);return F.flush(),await It(F,m,4),F.bindBuffer(F.PIXEL_PACK_BUFFER,f),F.getBufferSubData(F.PIXEL_PACK_BUFFER,0,a),F.bindBuffer(F.PIXEL_PACK_BUFFER,null),F.deleteBuffer(f),F.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;Be.setTexture2D(e,0),F.copyTexSubImage2D(F.TEXTURE_2D,n,0,0,o,s,i,a),I.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(h.width*t),s=Math.floor(h.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,l=0,u=0,d=0}r===null?(f=0,p=0,m=0):(f=r.x,p=r.y,m=r.z);let g=tt.convert(t.format),_=tt.convert(t.type),v;t.isData3DTexture?(Be.setTexture3D(t,0),v=F.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(Be.setTexture2DArray(t,0),v=F.TEXTURE_2D_ARRAY):(Be.setTexture2D(t,0),v=F.TEXTURE_2D),I.activeTexture(F.TEXTURE0),I.pixelStorei(F.UNPACK_FLIP_Y_WEBGL,t.flipY),I.pixelStorei(F.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),I.pixelStorei(F.UNPACK_ALIGNMENT,t.unpackAlignment);let y=I.getParameter(F.UNPACK_ROW_LENGTH),b=I.getParameter(F.UNPACK_IMAGE_HEIGHT),x=I.getParameter(F.UNPACK_SKIP_PIXELS),S=I.getParameter(F.UNPACK_SKIP_ROWS),C=I.getParameter(F.UNPACK_SKIP_IMAGES);I.pixelStorei(F.UNPACK_ROW_LENGTH,h.width),I.pixelStorei(F.UNPACK_IMAGE_HEIGHT,h.height),I.pixelStorei(F.UNPACK_SKIP_PIXELS,l),I.pixelStorei(F.UNPACK_SKIP_ROWS,u),I.pixelStorei(F.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=ze.get(e),r=ze.get(t),h=ze.get(n.__renderTarget),g=ze.get(r.__renderTarget);I.bindFramebuffer(F.READ_FRAMEBUFFER,h.__webglFramebuffer),I.bindFramebuffer(F.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,ze.get(e).__webglTexture,i,d+n),F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,ze.get(t).__webglTexture,a,m+n)),F.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,F.DEPTH_BUFFER_BIT,F.NEAREST);I.bindFramebuffer(F.READ_FRAMEBUFFER,null),I.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||ze.has(e)){let n=ze.get(e),r=ze.get(t);I.bindFramebuffer(F.READ_FRAMEBUFFER,k),I.bindFramebuffer(F.DRAW_FRAMEBUFFER,A);for(let e=0;e<c;e++)w?F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):F.framebufferTexture2D(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,n.__webglTexture,i),T?F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):F.framebufferTexture2D(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,r.__webglTexture,a),i===0?T?F.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):F.copyTexSubImage2D(v,a,f,p,l,u,o,s):F.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,F.COLOR_BUFFER_BIT,F.NEAREST);I.bindFramebuffer(F.READ_FRAMEBUFFER,null),I.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?F.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?F.compressedTexSubImage3D(v,a,f,p,m,o,s,c,g,h.data):F.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?F.texSubImage2D(F.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?F.compressedTexSubImage2D(F.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):F.texSubImage2D(F.TEXTURE_2D,a,f,p,o,s,g,_,h);I.pixelStorei(F.UNPACK_ROW_LENGTH,y),I.pixelStorei(F.UNPACK_IMAGE_HEIGHT,b),I.pixelStorei(F.UNPACK_SKIP_PIXELS,x),I.pixelStorei(F.UNPACK_SKIP_ROWS,S),I.pixelStorei(F.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps===!0&&t.mipmapsAutoUpdate===!0&&F.generateMipmap(v),I.unbindTexture()},this.initRenderTarget=function(e){ze.get(e).__webglFramebuffer===void 0&&Be.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?Be.setTextureCube(e,0):e.isData3DTexture?Be.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?Be.setTexture2DArray(e,0):Be.setTexture2D(e,0),I.unbindTexture()},this.resetState=function(){j=0,M=0,N=null,I.reset(),nt.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return Tt}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=on._getDrawingBufferColorSpace(e),t.unpackColorSpace=on._getUnpackColorSpace()}},kl=480,Al=class{scene;camera;webgl;hemiLight;sunLight;constructor(e){this.scene=new ar,this.camera=new qa(90,window.innerWidth/window.innerHeight,.1,220),this.camera.rotation.order=`YXZ`,this.scene.add(this.camera),this.webgl=new Ol({antialias:!1,powerPreference:`high-performance`}),this.webgl.setPixelRatio(1),e.appendChild(this.webgl.domElement),this.hemiLight=new Fa(0xd9ecff,3881010,.92),this.scene.add(this.hemiLight),this.sunLight=new Qa(0xfff1d6,1.18),this.sunLight.position.set(22,38,16),this.scene.add(this.sunLight),this.setEnvironment(`hub`),this.handleResize(),window.addEventListener(`resize`,this.handleResize)}setEnvironment(e){e===`hub`?this.applyLighting({bgHex:1119775,fogHex:1251620,fogDensity:.015,hemiSky:0xcbe6ff,hemiGround:3812386,hemiIntensity:.85,sunColor:0xffe7c2,sunIntensity:.72,sunPos:[8,12,4]}):this.applyLighting({bgHex:8562372,fogHex:8562372,fogDensity:.0082,hemiSky:0xd9ecff,hemiGround:3881010,hemiIntensity:.92,sunColor:0xfff1d6,sunIntensity:1.18,sunPos:[22,38,16]})}applyLighting(e){this.scene.background=new nr(e.bgHex),this.scene.fog=new ir(e.fogHex,e.fogDensity),this.hemiLight.color.setHex(e.hemiSky),this.hemiLight.groundColor.setHex(e.hemiGround),this.hemiLight.intensity=e.hemiIntensity,this.sunLight.color.setHex(e.sunColor),this.sunLight.intensity=e.sunIntensity,this.sunLight.position.set(e.sunPos[0],e.sunPos[1],e.sunPos[2])}syncCamera(e,t,n,r,i,a,o){this.camera.position.set(e,t,n),this.camera.rotation.set(i,r,a),Math.abs(this.camera.fov-o)>.05&&(this.camera.fov=o,this.camera.updateProjectionMatrix())}render(){this.webgl.render(this.scene,this.camera)}handleResize=()=>{let e=window.innerWidth/window.innerHeight,t=Math.max(320,Math.round(kl*e));this.camera.aspect=e,this.camera.updateProjectionMatrix(),this.webgl.setSize(t,kl,!1)}},jl=class{group=new R;doorLeftMesh=null;doorRightMesh=null;doorStatusMat=null;ventLightMats=new Map;doorSlideDistance=2.6;doorBaseLeftX=-1.3;doorBaseRightX=1.3;constructor(e){e.add(this.group)}buildFromWorld(e,t,n,r,i,a=[],o=!0,s){this.clear();let c=s?.floorStyle??`courtyard_grid`,l=s?.wallColorA??`#6b7280`,u=s?.wallColorB??`#535966`,d=s?s.hasGlassDome:o;if(this.buildFloor(t,n,c,s?.isCircularHall??!1),d?this.buildGlassDome(t,n,r):this.buildIndoorCeiling(t,n,r,s?.ceilingColor??1975600,s?.lightStripColor??9684477),s?.pointLights)for(let e of s.pointLights){let t=new Ya(e.color,e.intensity,e.distance,1.35);t.position.set(e.x,e.y,e.z),this.group.add(t)}let f={wall:new U({map:this.createGridTexture(l,u,16)}),innerWall:new U({color:4674921}),pillar:new U({color:4674921}),pillarTrim:new U({color:3359061}),woodDark:new U({color:8146726}),woodLight:new U({color:0xb2824b}),metalDark:new U({color:3094338}),metalLight:new U({color:9741240}),concrete:new U({color:8423313}),hazard:new U({color:0xd99b26}),boxClutter:new U({color:9729106})};for(let t of e.getColliders()){if(t.tag===`door`||t.tag===`exit`||t.tag===`crate`||t.tag===`barrel`)continue;let e=t.maxX-t.minX,n=t.maxZ-t.minZ,r=t.height,i=(t.minX+t.maxX)*.5,a=(t.minZ+t.maxZ)*.5;if(t.id.startsWith(`labtable-`))this.buildLabTable(i,a,e,n,r);else if(t.id.startsWith(`bookshelf-`))this.buildBookshelf(i,a,e,n,r);else if(t.id.startsWith(`glassbox-`))this.buildGlassTerrarium(i,a,e,n,r);else if(t.id.startsWith(`cafetable-`))this.buildCafeteriaTable(i,a,e,n,r);else if(t.id.startsWith(`kitchencounter-`))this.buildKitchenCounter(i,a,e,n,r);else if(t.id.startsWith(`cryopod-`))this.buildCryoPod(i,a,e,n,r);else if(t.id.startsWith(`reactor-`))this.buildReactorPylon(i,a,e,n,r);else if(t.id.startsWith(`planter-`))this.buildBotanicalPlanter(i,a,e,n,r);else if(t.id.startsWith(`innerwall-`))this.buildInteriorPartitionWall(i,a,e,n,r,f.wall,f.pillarTrim);else switch(t.tag){case`wall`:{let t=new B(new V(e,r,n),f.wall);t.position.set(i,r*.5,a),this.group.add(t);break}case`pillar`:this.buildPillar(i,a,e,n,r,f.pillar,f.pillarTrim);break;case`table`:this.buildTable(i,a,e,n,r,f.woodDark,f.metalDark);break;case`barricade`:this.buildBarricade(i,a,e,n,r,f.concrete,f.hazard);break;case`shelf`:this.buildShelf(t,f.metalDark,f.woodDark,f.boxClutter);break;case`bench`:this.buildBench(i,a,e,n,r,f.woodLight,f.metalDark)}}if(s?.posters)for(let e of s.posters)this.buildWallPoster(e);if(s?.corpses)for(let e of s.corpses)this.buildResearcherCorpse(e);this.buildAnimatedDoor(i,r),this.buildSpawnerVents(a)}clear(){for(this.doorLeftMesh=null,this.doorRightMesh=null,this.doorStatusMat=null,this.ventLightMats.clear();this.group.children.length>0;)this.group.remove(this.group.children[0])}updateDoorAnimation(e,t){if(!this.doorLeftMesh||!this.doorRightMesh||!this.doorStatusMat)return;let n=Math.max(0,Math.min(1,e)),r=n*n*(3-2*n);this.doorLeftMesh.position.x=this.doorBaseLeftX-this.doorSlideDistance*r,this.doorRightMesh.position.x=this.doorBaseRightX+this.doorSlideDistance*r,this.doorStatusMat.color.setHex(t?3462041:0xef4444)}updateVentLights(e){for(let t of e){let e=this.ventLightMats.get(t.id);e&&e.color.setHex(t.flashTimer>0?0xf97316:3359061)}}buildFloor(e,t,n,r){let i;n===`cafeteria_check`?(i=this.createCheckerTexture(`#d8ceb8`,`#686d76`,32),i.repeat.set(e/3,(t+8)/3)):n===`lab_clean`?(i=this.createGridTexture(`#cbd5e1`,`#94a3b8`,16),i.repeat.set(e/2,(t+8)/2)):n===`cryo_metal`?(i=this.createGridTexture(`#29384a`,`#1b2636`,16),i.repeat.set(e/2.2,(t+8)/2.2)):n===`reactor_plate`?(i=this.createGridTexture(`#3b3a3d`,`#242326`,16),i.repeat.set(e/2.4,(t+8)/2.4)):n===`rotunda_radial`?(i=this.createCheckerTexture(`#3f4856`,`#2e3642`,32),i.repeat.set(e/4,(t+8)/4)):n===`botanical_stone`?(i=this.createGridTexture(`#57605a`,`#434b46`,16),i.repeat.set(e/2.4,(t+8)/2.4)):(i=this.createGridTexture(`#4a4d52`,`#3c3f45`,16),i.repeat.set(e/2.2,(t+8)/2.2));let a=new B(new Qi(e,t+8),new U({map:i}));if(a.rotation.x=-Math.PI/2,a.position.z=-4,this.group.add(a),n===`rotunda_radial`||r){let t=[[24.5,25.6,n===`rotunda_radial`?0xd4a437:6583435],[15.6,17.2,n===`rotunda_radial`?1976635:3359061],[7.2,8.2,n===`rotunda_radial`?0xd4a437:4674921],[.4,3.6,n===`rotunda_radial`?1976635:2502459]];for(let[e,n,r]of t){let t=new B(new $i(e,n,32),new z({color:r,side:2}));t.rotation.x=-Math.PI/2,t.position.set(0,.022,0),this.group.add(t)}let r=new z({color:n===`rotunda_radial`?9741240:6583435});for(let t=0;t<4;t++){let n=new B(new Qi(.45,e*.78),r);n.rotation.x=-Math.PI/2,n.rotation.z=t*Math.PI/4,n.position.set(0,.018,0),this.group.add(n)}}else{let e=n===`lab_clean`?9741240:n===`cafeteria_check`?8736039:n===`cryo_metal`?1981023:5856870,r=new B(new Qi(6,t+5),new U({color:e}));r.rotation.x=-Math.PI/2,r.position.set(0,.015,-2.5),this.group.add(r);let i=new z({color:n===`reactor_plate`?0xf59e0b:n===`cryo_metal`?3718648:9741240}),a=new Qi(.16,t+2);for(let e of[-1,1]){let t=new B(a,i);t.rotation.x=-Math.PI/2,t.position.set(e*2.75,.02,-1),this.group.add(t)}}}buildIndoorCeiling(e,t,n,r,i){let a=new B(new Qi(e+2,t+10),new U({color:r}));a.rotation.x=Math.PI/2,a.position.set(0,n,-4),this.group.add(a);let o=new U({color:2765634}),s=new z({color:i}),c=Math.max(3,Math.floor(t/12));for(let r=0;r<c;r++){let i=-t*.4+r/Math.max(1,c-1)*(t*.8),a=new B(new V(e-1.5,.36,.5),o);a.position.set(0,n-.18,i),this.group.add(a);for(let t of[-1,1]){let r=new B(new V(e*.28,.12,.35),s);r.position.set(t*e*.22,n-.1,i+2.8),this.group.add(r)}}}buildLabTable(e,t,n,r,i){let a=new U({color:0xe2e8f0}),o=new U({color:3359061}),s=new U({color:1976635}),c=new z({color:3718648}),l=new B(new V(n,.12,r),a);l.position.set(e,i-.06,t);let u=new B(new V(n*.88,i-.14,r*.84),o);u.position.set(e,(i-.14)*.5,t),this.group.add(l,u);let d=new B(new V(.42,.03,.32),c);d.position.set(e+(n>r?n*.1:0),i+.015,t+(r>=n?r*.1:0)),this.group.add(d);let f=new R,p=new B(new V(.36,.06,.12),s);f.add(p);let m=[4906624,3718648,0xfacc15,0xef4444];for(let e=0;e<4;e++){let t=new B(new H(.022,.022,.22,6),new z({color:m[e]}));t.position.set(-.12+e*.08,.12,0),f.add(t)}f.position.set(e+(n>r?n*.24:0),i+.03,t+(r>=n?r*.22:0)),this.group.add(f)}buildBookshelf(e,t,n,r,i){let a=new U({color:3877406}),o=new B(new V(n,i,r),a);o.position.set(e,i*.5,t),this.group.add(o);let s=[0xb91c1c,1920728,1409085,0xd97706,0xe2e8f0,7153881],c=r>n,l=c?r-.5:n-.5,u=Math.max(4,Math.floor(l/.55)),d=(c?n:r)*.5+.03;for(let n of[.65,1.4,2.15,2.75])for(let r=0;r<u;r++){let i=-l*.46+r/Math.max(1,u-1)*l*.92,a=.34+(r*7+Math.round(n*10))%3*.06,o=new U({color:s[(r+Math.round(n*3))%s.length]}),f=new B(new V(c?.24:.36,a,c?.36:.24),o),p=e<0?1:-1;c?f.position.set(e+p*(d-.14),n,t+i):f.position.set(e+i,n,t+d-.14),this.group.add(f)}}buildGlassTerrarium(e,t,n,r,i){let a=new U({color:1976635}),o=new z({color:3718648,transparent:!0,opacity:.26,side:2,depthWrite:!1}),s=new z({color:4906624,wireframe:!0}),c=new U({color:4140577}),l=new B(new V(n,.52,r),a);l.position.set(e,.26,t);let u=new B(new V(n+.06,.2,r+.06),a);u.position.set(e,i-.1,t);let d=i-.72,f=new B(new V(n*.94,d,r*.94),o);f.position.set(e,.52+d*.5,t);let p=new V(.1,d,.1);for(let i of[-1,1])for(let o of[-1,1]){let s=new B(p,a);s.position.set(e+n*.47*i,.52+d*.5,t+r*.47*o),this.group.add(s)}let m=new B(new V(n*.82,.18,r*.82),c);m.position.set(e,.61,t);let h=new B(new Yi(Math.min(n,r)*.24,0),s);h.position.set(e,.52+d*.5,t),this.group.add(l,u,f,m,h)}buildCafeteriaTable(e,t,n,r,i){let a=r>=n,o=a?r:n,s=a?n:r,c=new U({color:0xe5e0d5}),l=new U({color:3359061}),u=new U({color:0xb91c1c}),d=new U({color:9741240}),f=new R;f.position.set(e,0,t),a||(f.rotation.y=Math.PI*.5);let p=new B(new V(s*.52,.1,o),c);p.position.y=i-.05,f.add(p);let m=s*.39;for(let e of[-1,1]){let t=new B(new V(.42,.08,o*.96),u);t.position.set(e*m,.46,0),f.add(t)}let h=Math.max(2,Math.round(o/3));for(let e=0;e<h;e++){let t=-o*.38+e/Math.max(1,h-1)*(o*.76),n=new B(new V(s*.86,.05,.28),l);n.position.set(0,.025,t);let r=new B(new H(.06,.08,i-.1,7),l);r.position.set(0,(i-.1)*.5,t);let a=new B(new V(s*.82,.08,.08),l);a.position.set(0,.38,t),f.add(n,r,a)}let g=new B(new V(.42,.03,.56),d);g.position.set(.14,i+.015,o*.36);let _=g.clone();_.position.set(-.14,i+.015,-o*.38),f.add(g,_),this.group.add(f)}buildKitchenCounter(e,t,n,r,i){let a=new U({color:4674921}),o=new U({color:0xcbd5e1}),s=new U({color:9741240}),c=new z({color:0xbae6fd,transparent:!0,opacity:.25}),l=new B(new V(n,i-.1,r),a);l.position.set(e,(i-.1)*.5,t);let u=new B(new V(n+.1,.1,r+.1),o);u.position.set(e,i-.05,t);let d=new B(new V(.06,.55,r*.92),c);d.position.set(e+(e<0?n*.45:-n*.45),i+.28,t),this.group.add(l,u,d);for(let a of[-r*.4,r*.4]){let r=new B(new V(n*.55,.08,1.1),s);r.position.set(e,i+.04,t+a),this.group.add(r)}}buildCryoPod(e,t,n,r,i){let a=Math.min(n,r)*.46,o=new U({color:1976635}),s=new z({color:3718648,transparent:!0,opacity:.34,depthWrite:!1}),c=new z({color:8246268,wireframe:!0}),l=new B(new H(a*1.06,a*1.12,.55,12),o);l.position.set(e,.275,t);let u=new B(new H(a*1.08,a*1.06,.55,12),o);u.position.set(e,i-.275,t);let d=new B(new H(a*.9,a*.9,i-1.1,12),s);d.position.set(e,i*.5,t);let f=new B(new H(a*.36,a*.36,i-1.5,8),c);f.position.set(e,i*.5,t),this.group.add(l,u,d,f)}buildReactorPylon(e,t,n,r,i){let a=new U({color:2565930}),o=new z({color:0xf97316}),s=new B(new V(n*.88,i,r*.88),a);s.position.set(e,i*.5,t),this.group.add(s);for(let a of[1.4,3.2,5.2,7]){if(a>=i-.5)continue;let s=new B(new V(n,.32,r),o);s.position.set(e,a,t),this.group.add(s)}}buildBotanicalPlanter(e,t,n,r,i){let a=new U({color:6583435}),o=new U({color:3877406}),s=new U({color:3114330}),c=new U({color:4766584}),l=new B(new V(n,i,r),a);l.position.set(e,i*.5,t);let u=new B(new V(n-.3,.14,r-.3),o);u.position.set(e,i-.04,t),this.group.add(l,u);let d=r>n,f=Math.max(2,Math.floor((d?r:n)/2.2));for(let a=0;a<f;a++){let o=-((d?r:n)*.38)+a/Math.max(1,f-1)*((d?r:n)*.76),l=new B(new Yi(.75+a%2*.22,0),a%2==0?s:c);l.position.set(e+(d?0:o),i+.52,t+(d?o:0)),this.group.add(l)}}buildInteriorPartitionWall(e,t,n,r,i,a,o){let s=new B(new V(n,i,r),a);s.position.set(e,i*.5,t);let c=new B(new V(n+.08,.36,r+.08),o);c.position.set(e,.18,t);let l=new B(new V(n+.1,.22,r+.1),o);l.position.set(e,i+.06,t),this.group.add(s,c,l)}buildResearcherCorpse(e){let t=new R,n=new U({color:0xd8dce0}),r=new U({color:0x993338}),i=new U({color:2896704}),a=new U({color:0xc4a495}),o=new U({color:2038554}),s=new U({color:1447965}),c=new z({color:6032400,transparent:!0,opacity:.86,depthWrite:!1}),l=new U({color:5914152}),u=new U({color:0xe2e8f0}),d=new z({color:3718648}),f=new B(new Ki(.88,12),c);f.rotation.x=-Math.PI*.5,f.position.set(.08,.022,-.05),t.add(f);for(let n=0;n<4;n++){let r=n*1.65+e.yaw,i=new B(new Ki(.16+n%2*.1,7),c);i.rotation.x=-Math.PI*.5,i.position.set(Math.cos(r)*.92,.023,Math.sin(r)*.85),t.add(i)}let p=e.pose===`face_down`,m=new B(new V(.44,.2,.62),n);m.position.set(0,.11,-.14);let h=new B(new V(.32,.21,.34),r);h.position.set(.04,.115,-.12);let g=new B(new V(.46,.15,.32),n);g.position.set(0,.085,.28);let _=new B(new ea(.145,8,7),a);_.position.set(p?.04:-.04,.135,-.58);let v=new B(new ea(.15,8,6,0,Math.PI*2,0,Math.PI*.58),o);v.position.set(_.position.x,.15,-.59),v.rotation.x=p?.3:-.6;let y=new B(new H(.052,.045,.62,6),n);y.rotation.x=Math.PI*.5,y.rotation.z=e.pose===`slumped`?.95:.55,y.position.set(-.36,.08,-.26);let b=new B(new H(.052,.045,.62,6),r);b.rotation.x=Math.PI*.5,b.rotation.z=-.82,b.position.set(.38,.08,-.18);let x=new B(new H(.068,.055,.78,7),i);x.rotation.x=Math.PI*.5,x.rotation.z=.16,x.position.set(-.15,.08,.66);let S=new B(new H(.068,.055,.78,7),i);S.rotation.x=Math.PI*.5,S.rotation.z=-.24,S.position.set(.18,.08,.64);let C=new B(new V(.11,.09,.2),s);C.position.set(-.22,.06,1.06);let w=new B(new V(.11,.09,.2),s);w.position.set(.28,.06,1.02);let T=new B(new V(.08,.02,.11),d);T.position.set(-.12,.22,-.26);let E=new B(new V(.26,.025,.34),l);E.position.set(.62,.02,-.42),E.rotation.y=.45;let D=new B(new V(.22,.03,.28),u);D.position.set(.62,.025,-.42),D.rotation.y=.45,t.add(m,h,g,_,v,y,b,x,S,C,w,T,E,D),t.position.set(e.x,0,e.z),t.rotation.y=e.yaw,this.group.add(t)}buildWallPoster(e){let t=new U({color:1976635}),n=this.createPosterTexture(e.title,e.accent,e.kind),r=new R;r.position.set(e.x,e.y,e.z),r.rotation.y=e.rotY;let i=new B(new V(e.width+.18,e.height+.18,.08),t),a=new B(new Qi(e.width,e.height),new z({map:n}));a.position.z=.05,r.add(i,a),this.group.add(r)}buildSpawnerVents(e){let t=new U({color:1976635}),n=new z({color:593172});for(let r of e){let e=new R;e.position.set(r.x,r.y,r.z);let i=new B(new V(2,1.5,2),t),a=new B(new V(1.4,.9,1.4),n);a.position.set(r.inwardX*.45,-.15,r.inwardZ*.45);let o=new z({color:3359061}),s=new B(new V(1.5,.22,1.5),o);s.position.set(r.inwardX*.35,-.82,r.inwardZ*.35),this.ventLightMats.set(r.id,o),e.add(i,a,s),this.group.add(e)}}buildPillar(e,t,n,r,i,a,o){let s=new B(new V(n*.9,i,r*.9),a);s.position.set(e,i*.5,t);let c=new B(new V(n,.5,r),o);c.position.set(e,.25,t);let l=new B(new V(n,.45,r),o);l.position.set(e,i-.225,t),this.group.add(s,c,l)}buildTable(e,t,n,r,i,a,o){let s=.14,c=new B(new V(n,s,r),a);c.position.set(e,i-s*.5,t),this.group.add(c);let l=i-s,u=new V(.14,l,.14),d=n*.5-.15,f=r*.5-.15;for(let n of[-1,1])for(let r of[-1,1]){let i=new B(u,o);i.position.set(e+n*d,l*.5,t+r*f),this.group.add(i)}}buildBarricade(e,t,n,r,i,a,o){let s=new B(new V(n,i*.45,r),a);s.position.set(e,i*.225,t);let c=new B(new V(n*.98,i*.45,r*.65),a);c.position.set(e,i*.675,t);let l=new B(new V(n*.98,i*.12,r*.68),o);l.position.set(e,i*.94,t),this.group.add(s,c,l)}buildShelf(e,t,n,r){let i=e.maxX-e.minX,a=e.maxZ-e.minZ,o=e.height,s=(e.minX+e.maxX)*.5,c=(e.minZ+e.maxZ)*.5,l=new V(.14,o,.14),u=i*.5-.08,d=a*.5-.08;for(let e of[-1,1])for(let n of[-1,1]){let r=new B(l,t);r.position.set(s+e*u,o*.5,c+n*d),this.group.add(r)}let f=[.65,1.55,o-.1],p=new V(i,.1,a);for(let e of f){let t=new B(p,n);t.position.set(s,e,c),this.group.add(t)}let m=new B(new V(i*.65,.55,a*.26),r);m.position.set(s,.98,c-a*.22);let h=new B(new V(i*.6,.65,a*.3),r);h.position.set(s,1.92,c+a*.18),this.group.add(m,h)}buildBench(e,t,n,r,i,a,o){let s=new B(new V(n,.12,r),a);s.position.set(e,i-.06,t),this.group.add(s);let c=i-.12,l=r>n,u=l?new V(n*.78,c,.14):new V(.14,c,r*.78);for(let i of[-1,1]){let a=new B(u,o);l?a.position.set(e,c*.5,t+i*(r*.5-.28)):a.position.set(e+i*(n*.5-.28),c*.5,t),this.group.add(a)}}buildAnimatedDoor(e,t){let n=new U({color:2501427}),r=new U({color:3884114}),i=new U({color:6583435}),a=Math.max(.5,t-e.height),o=new B(new V(e.width+1.4,a,1.15),n);o.position.set(e.x,e.height+a*.5,e.z),this.group.add(o);let s=new V(.5,e.height,1.3),c=new B(s,n);c.position.set(e.x-e.width*.5-.22,e.height*.5,e.z);let l=new B(s,n);l.position.set(e.x+e.width*.5+.22,e.height*.5,e.z),this.group.add(c,l),this.doorStatusMat=new z({color:0xef4444});let u=new B(new V(e.width-.5,.34,1.38),this.doorStatusMat);u.position.set(e.x,e.height+.42,e.z),this.group.add(u);let d=e.width*.5,f=new V(d-.04,e.height,.48),p=new V(d-.45,.34,.54);this.doorLeftMesh=new B(f,r);let m=new B(p,i);m.position.y=.2,this.doorLeftMesh.add(m),this.doorRightMesh=new B(f,r);let h=new B(p,i);h.position.y=.2,this.doorRightMesh.add(h),this.doorBaseLeftX=e.x-d*.5,this.doorBaseRightX=e.x+d*.5,this.doorSlideDistance=d+.18,this.doorLeftMesh.position.set(this.doorBaseLeftX,e.height*.5,e.z),this.doorRightMesh.position.set(this.doorBaseRightX,e.height*.5,e.z),this.group.add(this.doorLeftMesh,this.doorRightMesh)}buildGlassDome(e,t,n){let r=new ea(1,16,10,0,Math.PI*2,0,Math.PI*.5),i=e*.58,a=t*.58,o=new B(r,new z({color:0xaad8ff,transparent:!0,opacity:.16,side:2,depthWrite:!1}));o.scale.set(i,16,a),o.position.set(0,n-.8,0),this.group.add(o);let s=new B(r,new z({color:3359061,wireframe:!0,transparent:!0,opacity:.45}));s.scale.set(i*.996,15.936,a*.996),s.position.set(0,n-.8,0),this.group.add(s)}createGridTexture(e,t,n){let r=document.createElement(`canvas`);r.width=n,r.height=n;let i=r.getContext(`2d`);i.fillStyle=e,i.fillRect(0,0,n,n),i.strokeStyle=t,i.lineWidth=2,i.strokeRect(0,0,n,n);let a=new Hi(r);return a.wrapS=ee,a.wrapT=ee,a.magFilter=P,a.minFilter=P,a}createCheckerTexture(e,t,n){let r=document.createElement(`canvas`);r.width=n,r.height=n;let i=r.getContext(`2d`),a=n/2;i.fillStyle=e,i.fillRect(0,0,n,n),i.fillStyle=t,i.fillRect(0,0,a,a),i.fillRect(a,a,a,a);let o=new Hi(r);return o.wrapS=ee,o.wrapT=ee,o.magFilter=P,o.minFilter=P,o}createPosterTexture(e,t,n){let r=document.createElement(`canvas`);r.width=256,r.height=128;let i=r.getContext(`2d`);if(i.fillStyle=`#0f172a`,i.fillRect(0,0,256,128),i.strokeStyle=t,i.lineWidth=4,i.strokeRect(3,3,250,122),i.fillStyle=t,i.fillRect(6,6,244,22),i.fillStyle=`#0f172a`,i.font=`bold 12px Consolas, monospace`,i.fillText(e.slice(0,32),12,21),i.strokeStyle=t,i.fillStyle=t,n===`chart`){[26,48,36,62,54,72].forEach((e,t)=>{i.fillRect(20+t*22,110-e,14,e)}),i.fillStyle=`#cbd5e1`;for(let e=0;e<4;e++)i.fillRect(162,42+e*16,76-e*8,6)}else if(n===`anatomy`){i.lineWidth=2,i.beginPath(),i.arc(64,54,12,0,Math.PI*2),i.moveTo(64,66),i.lineTo(64,102),i.moveTo(40,74),i.lineTo(88,74),i.moveTo(44,84),i.lineTo(84,84),i.stroke(),i.fillStyle=`#94a3b8`;for(let e=0;e<5;e++)i.fillRect(116,40+e*14,120,5)}else if(n===`blueprint`){i.strokeStyle=`#1e3a5f`,i.lineWidth=1;for(let e=16;e<240;e+=16)i.beginPath(),i.moveTo(e,34),i.lineTo(e,118),i.stroke();i.strokeStyle=t,i.lineWidth=2,i.strokeRect(28,44,96,64),i.beginPath(),i.arc(182,76,28,0,Math.PI*2),i.stroke()}else i.beginPath(),i.moveTo(64,40),i.lineTo(96,106),i.lineTo(32,106),i.closePath(),i.lineWidth=3,i.stroke(),i.font=`bold 34px Consolas, monospace`,i.fillText(`!`,55,96),i.fillStyle=`#f8fafc`,i.font=`bold 14px Consolas, monospace`,i.fillText(`CAUTION // LEVEL 5`,112,68),i.fillStyle=`#94a3b8`,i.font=`11px Consolas, monospace`,i.fillText(`AUTHORIZED STAFF ONLY`,112,90);let a=new Hi(r);return a.magFilter=P,a.minFilter=P,a}},Ml={width:22,depth:24,height:6.2,spawnX:0,spawnZ:12.15,gateZ:-12},Nl=class{group=new R;podDoorLeft=null;podDoorRight=null;podStatusMat=null;gateLeft=null;gateRight=null;gateStatusMat=null;roboTurret=null;roboArmUpper=null;roboGlassHand=null;roboClothHand=null;clothMesh=null;floatingProps=[];animTime=0;stations=[{id:`armory`,x:-6.4,z:-1.8,radius:3.1,label:`[E] 武器檯（更換武器與能力）`},{id:`skills`,x:-6.4,z:1.9,radius:2.7,label:`[E] 技能樹與創造模式（亦可按 [K] 開啟）`},{id:`bar`,x:5.5,z:-.2,radius:3.6,label:`[E] 吧檯（消耗金幣強化基礎屬性）`},{id:`vending`,x:-8,z:-8.8,radius:2.8,label:`[E] 飲料販賣機（15G 回血並附帶護盾）`},{id:`mission_gate`,x:0,z:-10.8,radius:3.8,label:`[E] 區域大門（選擇房間出擊）`},{id:`range_console`,x:-14.2,z:8.6,radius:3.4,label:`[E] 靶場控制檯（切換 Lv.1~3 難度 / 木樁或實戰 / 刷新）`}];constructor(e){e.add(this.group)}clear(){for(this.podDoorLeft=null,this.podDoorRight=null,this.podStatusMat=null,this.gateLeft=null,this.gateRight=null,this.gateStatusMat=null,this.roboTurret=null,this.roboArmUpper=null,this.roboGlassHand=null,this.roboClothHand=null,this.clothMesh=null,this.floatingProps.length=0;this.group.children.length>0;)this.group.remove(this.group.children[0])}build(e){this.clear(),e.clear();let t=Ml.width,n=Ml.depth,r=Ml.height,i=4.8,a=(t-i)*.5;e.addBoxCenter(`hub-wall-nl`,`wall`,-(i*.5+a*.5),-n/2,a,1,r),e.addBoxCenter(`hub-wall-nr`,`wall`,i*.5+a*.5,-n/2,a,1,r),e.addBoxCenter(`hub-gate`,`door`,0,-n/2,i,.8,4.4,!0),e.addBoxCenter(`hub-airlock-l`,`wall`,-3.2,-n/2-3.2,1,6.4,r),e.addBoxCenter(`hub-airlock-r`,`wall`,3.2,-n/2-3.2,1,6.4,r),e.addBoxCenter(`hub-airlock-b`,`wall`,0,-n/2-6.4,7.4,1,r),e.addBoxCenter(`hub-wall-wn`,`wall`,-t/2,-4.5,1,15,r),e.addBoxCenter(`hub-wall-ws`,`wall`,-t/2,9.7,1,4.6,r),e.addBoxCenter(`hub-wall-e`,`wall`,t/2,0,1,n,r),e.addBoxCenter(`range-wall-w`,`wall`,-37,2.5,1,17,r),e.addBoxCenter(`range-wall-n`,`wall`,-24,-6,26,1,r),e.addBoxCenter(`range-wall-s`,`wall`,-24,11,26,1,r),e.addBoxCenter(`range-pillar-n`,`pillar`,-22.5,-1.2,1.6,1.6,r),e.addBoxCenter(`range-pillar-s`,`pillar`,-22.5,6.6,1.6,1.6,r),e.addBoxCenter(`range-console-desk`,`table`,-14.2,9.6,2.2,1.2,1.05);let o=3.2,s=(t-o)*.5;e.addBoxCenter(`hub-wall-sl`,`wall`,-(o*.5+s*.5),n/2,s,1,r),e.addBoxCenter(`hub-wall-sr`,`wall`,o*.5+s*.5,n/2,s,1,r),e.addBoxCenter(`hub-pod-back`,`wall`,0,n/2+2.1,3.8,.8,3.6),e.addBoxCenter(`hub-pod-left`,`wall`,-1.85,n/2+1,.6,2.2,3.6),e.addBoxCenter(`hub-pod-right`,`wall`,1.85,n/2+1,.6,2.2,3.6),e.addBoxCenter(`hub-pod-door`,`door`,0,n/2-.1,o,.45,3.2,!1),e.addBoxCenter(`hub-armory-table`,`table`,-8,-1.5,2,5.4,.96),e.addBoxCenter(`hub-bar-counter`,`table`,7.3,-.2,1.5,7.6,1.08),e.addBoxCenter(`hub-bar-return-n`,`table`,8.9,-3.6,2.6,.9,1.08),e.addBoxCenter(`hub-bar-return-s`,`table`,8.9,3.2,2.6,.9,1.08),e.addBoxCenter(`hub-vending`,`shelf`,-9.2,-9.2,1.6,1.4,2.6),e.addBoxCenter(`hub-bio-l`,`pillar`,-4.8,-10.4,1.3,1.3,4.6),e.addBoxCenter(`hub-bio-r`,`pillar`,4.8,-10.4,1.3,1.3,4.6),e.addBoxCenter(`hub-lounge-table-w`,`table`,-5.4,9.2,1.5,1.5,.78),e.addBoxCenter(`hub-lounge-table-e`,`table`,6.8,7.8,1.5,1.5,.78),this.buildLabShell(t,n,r),this.buildLighting(t,n,r),this.buildCarpets(),this.buildRecessedSpawnPod(n/2),this.buildMissionGate(0,-n/2,i,4.4,r),this.buildWeaponWorkbench(-8,-1.5),this.buildBarAndRoboticArm(7.3,-.2,r),this.buildVendingMachine(-9.2,-9.2),this.buildLoungeFurniture(),this.buildLabDecorations(t,n,r),this.buildFiringRange(r),this.updatePodDoor(1),this.updateMissionGate(0,!1)}updatePodDoor(e){if(!this.podDoorLeft||!this.podDoorRight||!this.podStatusMat)return;let t=Math.max(0,Math.min(1,e)),n=t*t*(3-2*t);this.podDoorLeft.rotation.y=-n*1.08,this.podDoorRight.rotation.y=n*1.08,this.podStatusMat.color.setHex(t>.5?3718648:0xf59e0b)}updateMissionGate(e,t){if(!this.gateLeft||!this.gateRight||!this.gateStatusMat)return;let n=Math.max(0,Math.min(1,e)),r=n*n*(3-2*n);this.gateLeft.position.x=-1.2-2.35*r,this.gateRight.position.x=1.2+2.35*r,this.gateStatusMat.color.setHex(t?3462041:3718648)}updateAnimations(e){this.animTime+=e;let t=this.animTime;if(this.roboTurret&&this.roboArmUpper&&this.roboGlassHand&&this.roboClothHand&&this.clothMesh){this.roboTurret.rotation.y=Math.sin(t*.42)*.22,this.roboArmUpper.rotation.z=.08+Math.sin(t*.84)*.035,this.roboGlassHand.rotation.y=t*.9,this.roboGlassHand.rotation.z=.24+Math.sin(t*1.6)*.08;let e=5.4;this.roboClothHand.position.x=-.06+Math.cos(t*e)*.075,this.roboClothHand.position.y=-.3+Math.sin(t*e*2)*.04,this.roboClothHand.position.z=.02+Math.sin(t*e)*.075,this.roboClothHand.rotation.z=-.45+Math.cos(t*e)*.28,this.clothMesh.rotation.y=t*3.5}for(let n=0;n<this.floatingProps.length;n++){let r=this.floatingProps[n];r.rotation.y+=e*(n%2==0?1.1:-1.3),r.position.y+=Math.sin(t*2.2+n*1.7)*e*.08}}buildLabShell(e,t,n){let r=this.createTileTexture(`#2a313c`,`#1e242d`,16);r.repeat.set(e/1.8,(t+8)/1.8);let i=new B(new Qi(e+2,t+9),new U({map:r}));i.rotation.x=-Math.PI/2,i.position.set(0,0,-2.5),this.group.add(i);let a=new U({color:1777963}),o=new B(new Qi(e+2,t+9),a);o.rotation.x=Math.PI/2,o.position.set(0,n,-2.5),this.group.add(o);let s=new U({color:2897221});for(let t of[-8,-2,4,9]){let r=new B(new V(e,.32,.45),s);r.position.set(0,n-.16,t),this.group.add(r)}let c=this.createLabPanelTexture();c.repeat.set(6,2);let l=new U({map:c}),u=new U({color:2502717}),d=new z({color:3718648}),f=(e,t,n,r,i)=>{let a=new B(new V(n,i,r),l);a.position.set(e,i*.5,t),this.group.add(a)},p=4.8,m=(e-p)*.5;f(-(p*.5+m*.5),-t/2,m,1,n),f(p*.5+m*.5,-t/2,m,1,n),f(-e/2,-4.5,1,15,n),f(-e/2,9.7,1,4.6,n);let h=new B(new V(1,n-3.9,4.6),l);h.position.set(-e/2,3.9+(n-3.9)*.5,5.2),this.group.add(h),f(e/2,0,1,t,n);let g=3.2,_=(e-g)*.5;f(-(g*.5+_*.5),t/2,_,1,n),f(g*.5+_*.5,t/2,_,1,n),f(0,t/2,4,1,n-3.3);let v=this.group.children[this.group.children.length-1];v.position.y=3.3+(n-3.3)*.5,f(-3.2,-t/2-3.2,1,6.4,n),f(3.2,-t/2-3.2,1,6.4,n),f(0,-t/2-6.4,7.4,1,n);let y=new B(new Qi(4.4,3.6),new z({color:959977}));y.position.set(0,2.2,-t/2-5.85),this.group.add(y);let b=new B(new V(.14,.45,t-1.2),u);b.position.set(e/2-.54,.225,0);let x=new B(new V(.08,.08,t-1.4),new z({color:0xf59e0b}));x.position.set(e/2-.52,3.65,0);let S=new B(new V(.08,.08,14),d);S.position.set(-e/2+.52,3.65,-4.5),this.group.add(b,x,S);let C=new z({color:0xdbeafe}),w=new z({color:0xfde68a});for(let e of[-7.5,-1.5,4.5]){let t=new B(new V(5.2,.1,.32),C);t.position.set(-5,n-.08,e);let r=new B(new V(5.2,.1,.32),w);r.position.set(5,n-.08,e),this.group.add(t,r)}}buildLighting(e,t,n){let r=new Ya(0xffb86c,2.4,18,1.4);r.position.set(6.4,n-1.5,-.2);let i=new Ya(9684477,2,16,1.5);i.position.set(-6.4,n-1.4,-1.5);let a=new Ya(3718648,1.8,9,1.6);a.position.set(0,2.7,12.2);let o=new Ya(7268279,1.5,14,1.5);o.position.set(0,4.5,-9.2),this.group.add(r,i,a,o)}buildCarpets(){let e=new B(new Qi(7.6,9.6),new U({color:0x9a732a}));e.rotation.x=-Math.PI/2,e.position.set(0,.014,2.6);let t=new B(new Qi(7,9),new U({color:6036772}));t.rotation.x=-Math.PI/2,t.position.set(0,.018,2.6);let n=new B(new Qi(3.2,3.2),new U({color:8138038}));n.rotation.x=-Math.PI/2,n.rotation.z=Math.PI/4,n.position.set(0,.021,2.6);let r=new B(new Qi(3.4,8.8),new U({color:1976635}));r.rotation.x=-Math.PI/2,r.position.set(0,.015,-6.8);let i=new B(new Qi(.12,8.8),new z({color:0xd4a437}));i.rotation.x=-Math.PI/2,i.position.set(-1.6,.019,-6.8);let a=i.clone();a.position.x=1.6,this.group.add(e,t,n,r,i,a)}buildRecessedSpawnPod(e){let t=e+.55,n=1.68,r=3.25,i=new U({color:2765892,side:2}),a=new U({color:6583435}),o=new z({color:3718648}),s=new B(new H(n,n,r,18,1,!0,-Math.PI*.62,Math.PI*1.24),i);s.position.set(0,r*.5,t),this.group.add(s);let c=new B(new H(1.76,1.8199999999999998,.14,18),a);c.position.set(0,.07,t);let l=new B(new $i(1.15,1.38,18),o);l.rotation.x=-Math.PI/2,l.position.set(0,.148,t);let u=new B(new H(1.7999999999999998,1.7999999999999998,.24,18),a);u.position.set(0,3.33,t),this.group.add(c,l,u);for(let e of[-.7,0,.7]){let n=new B(new V(.08,2.75,.08),o);n.position.set(Math.sin(e)*1.5799999999999998,r*.5,t+Math.cos(e)*1.5799999999999998),this.group.add(n)}let d=new U({color:1975600}),f=new B(new V(.35,3.45,.9),d);f.position.set(-1.62,r*.5,e-.1);let p=f.clone();p.position.x=1.62,this.podStatusMat=new z({color:3718648});let m=new B(new V(2.4,.18,.35),this.podStatusMat);m.position.set(0,3.47,e-.45),this.group.add(f,p,m);let h=new z({color:8246268,transparent:!0,opacity:.34,side:2,depthWrite:!1}),g=new U({color:4674921}),_=(e,n)=>{let i=new R;i.position.set(0,0,t);let a=new B(new H(1.63,1.63,3.01,10,1,!0,e,n),h);a.position.y=r*.5,i.add(a);for(let t of[.22,3.07]){let r=new B(new H(1.66,1.66,.12,10,1,!0,e,n),g);r.position.y=t,i.add(r)}let o=e<Math.PI?e+n:e,s=new B(new V(.08,3.05,.1),g);return s.position.set(Math.sin(o)*1.64,r*.5,Math.cos(o)*1.64),i.add(s),i};this.podDoorLeft=_(Math.PI,.85),this.podDoorRight=_(Math.PI-.85,.85),this.group.add(this.podDoorLeft,this.podDoorRight)}buildMissionGate(e,t,n,r,i){let a=new U({color:1975600}),o=new U({color:3359061}),s=new U({color:0xd97706}),c=Math.max(.5,i-r),l=new B(new V(n+1.4,c,1.2),a);l.position.set(e,r+c*.5,t);let u=new V(.5,r,1.35),d=new B(u,a);d.position.set(e-n*.5-.22,r*.5,t);let f=new B(u,a);f.position.set(e+n*.5+.22,r*.5,t),this.group.add(l,d,f),this.gateStatusMat=new z({color:3718648});let p=new B(new V(n-.6,.28,1.4),this.gateStatusMat);p.position.set(e,r+.32,t),this.group.add(p);let m=this.createSignTexture(`ARENA GATE // SECTOR 01`,`#0f172a`,`#38bdf8`),h=new B(new Qi(4,.72),new z({map:m}));h.position.set(e,r+1.02,t+.65),this.group.add(h);let g=n*.5,_=new V(g-.04,r,.48),v=new V(g-.3,.26,.54);this.gateLeft=new B(_,o);let y=new B(v,s);y.position.y=-.5,this.gateLeft.add(y),this.gateRight=new B(_,o);let b=new B(v,s);b.position.y=-.5,this.gateRight.add(b),this.gateLeft.position.set(-g*.5,r*.5,t),this.gateRight.position.set(g*.5,r*.5,t),this.group.add(this.gateLeft,this.gateRight)}buildWeaponWorkbench(e,t){let n=new R;n.position.set(e,0,t);let r=new U({color:2831426}),i=new U({color:4674921}),a=new U({color:0xd4a437}),o=new B(new V(1.7,.86,5.2),r);o.position.y=.43;let s=new B(new V(1.9,.1,5.4),i);s.position.y=.91,n.add(o,s);let c=new B(new V(.14,1.85,5),r);c.position.set(-.78,1.88,0),n.add(c);let l=this.createSignTexture(`ARMORY // LOADOUT`,`#111827`,`#fde047`),u=new B(new Qi(2.6,.48),new z({map:l}));u.rotation.y=Math.PI*.5,u.position.set(-.68,2.55,0),n.add(u);let d=new R,f=new B(new H(.032,.036,1.65,8),new U({color:3809812})),p=new B(new V(.24,.26,.36),new U({color:9741240}));p.position.set(0,.66,-.1);let m=new B(new H(.05,.05,.08,8),a);m.position.y=.25;let h=m.clone();h.position.y=-.2;let g=new B(new qi(.06,.3,4),a);g.position.y=.92,d.add(f,p,m,h,g),d.rotation.x=Math.PI*.5-.18,d.position.set(-.52,1.65,-.95),n.add(d);let _=new R,v=new B(new H(.025,.028,.82,7),new U({color:6503456})),y=new B(new V(.04,.32,.24),new U({color:0xbfdbfe}));y.position.set(0,.28,-.14),_.add(v,y),_.rotation.x=Math.PI*.5+.25,_.position.set(-.52,1.58,1.1),n.add(_);let b=new B(new H(.26,.34,.12,8),r);b.position.set(.1,1.02,1.85);let x=new B(new Zi(.22,0),new z({color:3718648,wireframe:!0}));x.position.set(.1,1.42,1.85),this.floatingProps.push(x),n.add(b,x);let S=new B(new V(.55,.3,.85),new U({color:3886395}));S.position.set(.15,1.11,-1.75),n.add(S),this.group.add(n)}buildBarAndRoboticArm(e,t,n){let r=new R;r.position.set(e,0,t);let i=new U({color:4860954}),a=new U({color:2501430}),o=new U({color:0xd4a437}),s=new U({color:3359061}),c=new z({color:0xf59e0b}),l=new B(new V(1.3,1,7.4),i);l.position.y=.5;let u=new B(new V(1.62,.1,7.65),a);u.position.y=1.05;let d=new B(new V(.08,.08,7.2),c);d.position.set(-.7,.96,0);let f=new B(new H(.035,.035,7.2,8),o);f.rotation.x=Math.PI*.5,f.position.set(-.82,.22,0),r.add(l,u,d,f);for(let e of[-3.4,3.4]){let t=new B(new V(2.6,1,.8),i);t.position.set(1.6,.5,e);let n=new B(new V(2.7,.1,.95),a);n.position.set(1.6,1.05,e),r.add(t,n)}let p=new U({color:8138038});for(let e of[-2.4,-.8,.8,2.4]){let t=new R;t.position.set(-1.35,0,e);let n=new B(new H(.05,.06,.72,7),s);n.position.y=.36;let i=new B(new H(.24,.28,.06,8),s);i.position.y=.03;let a=new B(new H(.26,.24,.1,10),p);a.position.y=.76,t.add(n,i,a),r.add(t)}let m=new B(new V(.18,2.9,6.6),i);m.position.set(2.95,2.05,0);let h=new B(new Qi(3.4,.62),new z({map:this.createSignTexture(`CYBER BAR // UPGRADES`,`#1c120d`,`#fbbf24`)}));h.rotation.y=-Math.PI*.5,h.position.set(2.81,3.85,0),r.add(m,h);let g=[2278750,0xf59e0b,3718648,0xef4444,0xa855f7,0xfde047];for(let e of[1.45,2.25,3]){let t=new B(new V(.65,.08,6.2),s);t.position.set(2.6,e,0);let n=new B(new V(.05,.05,6),c);n.position.set(2.83,e+.08,0),r.add(t,n);for(let t=0;t<9;t++){let n=-2.6+t*.64,i=new U({color:g[(t+Math.round(e))%g.length]}),a=new B(new H(.075,.085,.34,7),i);a.position.set(2.6,e+.21,n);let o=new B(new H(.028,.04,.14,6),i);o.position.set(2.6,e+.44,n),r.add(a,o)}}let _=new z({color:0xe0f2fe,transparent:!0,opacity:.55,side:2});for(let e of[-2.2,-1.75,1.9,2.3]){let t=new B(new H(.07,.05,.2,8),_);t.position.set(-.2,1.2,e),r.add(t)}let v=new R;v.position.set(1.1,n,0);let y=new B(new H(.58,.45,.28,12),s);y.position.y=-.14;let b=new B(new ta(.46,.035,6,14),new z({color:3718648}));b.rotation.x=Math.PI*.5,b.position.y=-.28,v.add(y,b),this.roboTurret=new R,this.roboTurret.position.y=-.3;let x=new B(new H(.28,.28,.4,10),o);x.position.y=-.2,this.roboTurret.add(x),this.roboArmUpper=new R,this.roboArmUpper.position.set(0,-.35,0);let S=new B(new H(.11,.13,2.15,8),s);S.position.set(-.22,-1.05,0),S.rotation.z=-.18;let C=new B(new ea(.2,10,8),o);C.position.set(-.44,-2.08,0);let w=new B(new H(.09,.1,1.85,8),s);w.position.set(-.74,-2.92,0),w.rotation.z=-.32;let T=new B(new H(.16,.14,.22,10),o);T.position.set(-1.05,-3.76,0);let E=new B(new ea(.08,8,6),new z({color:3718648}));E.position.set(-1.18,-3.76,0),this.roboArmUpper.add(S,C,w,T,E);let D=new R;D.position.set(-1.08,-3.86,0),this.roboGlassHand=new R,this.roboGlassHand.position.set(-.14,-.34,.24);let O=new B(new H(.04,.045,.42,6),s);O.position.y=.22;let k=new B(new V(.14,.08,.14),o),A=new B(new H(.015,.015,.18,6),_);A.position.y=-.14;let j=new B(new H(.08,.08,.02,8),_);j.position.y=-.23;let M=new B(new H(.11,.04,.22,10,1,!0),_);M.position.y=.04;let N=new B(new ta(.11,.012,5,12),new z({color:0xffffff}));N.rotation.x=Math.PI*.5,N.position.y=.15,this.roboGlassHand.add(O,k,A,j,M,N),this.roboClothHand=new R,this.roboClothHand.position.set(-.08,-.3,.04);let ee=new B(new H(.04,.045,.44,6),s);ee.position.y=.22;let te=new B(new V(.13,.07,.13),o);this.clothMesh=new B(new V(.24,.16,.22),new U({color:0xf8fafc})),this.clothMesh.position.set(-.05,-.06,.14),this.roboClothHand.add(ee,te,this.clothMesh),D.add(this.roboGlassHand,this.roboClothHand),this.roboArmUpper.add(D),this.roboTurret.add(this.roboArmUpper),v.add(this.roboTurret),r.add(v),this.group.add(r)}buildVendingMachine(e,t){let n=new R;n.position.set(e,0,t),n.rotation.y=Math.PI*.22;let r=new U({color:1976635}),i=new U({color:959977}),a=new z({color:593172}),o=new B(new V(1.45,2.45,1.05),r);o.position.y=1.225;let s=new B(new Qi(1.25,.34),new z({map:this.createSignTexture(`BIO-SODA // 15G`,`#0c4a6e`,`#7dd3fc`)}));s.position.set(0,2.2,.54);let c=new B(new V(.92,1.18,.12),a);c.position.set(-.14,1.38,.48);let l=[0xef4444,2278750,3718648,0xfacc15];for(let e=0;e<4;e++)for(let t=0;t<4;t++){let r=new B(new H(.055,.055,.16,6),new z({color:l[(e+t)%l.length]}));r.position.set(-.46+t*.21,.96+e*.28,.52),n.add(r)}let u=new B(new V(.24,.65,.06),i);u.position.set(.48,1.4,.53);let d=new B(new V(1.12,.36,.14),a);d.position.set(0,.38,.5),n.add(o,s,c,u,d),this.group.add(n)}buildLoungeFurniture(){let e=new U({color:3359061}),t=new U({color:6044193}),n=new U({color:4674921}),r=new z({color:0xfde68a});for(let[i,a]of[[-5.4,9.2],[6.8,7.8]]){let o=new R;o.position.set(i,0,a);let s=new B(new H(.09,.12,.72,8),e);s.position.y=.36;let c=new B(new H(.42,.48,.06,10),e);c.position.y=.03;let l=new B(new H(.75,.75,.08,12),t);l.position.y=.76;let u=new B(new H(.08,.12,.24,8),r);u.position.y=.92,o.add(s,c,l,u);for(let t of[-1,1]){let r=new R;r.position.set(t*1.15,0,0),r.rotation.y=t===1?-Math.PI*.5:Math.PI*.5;let i=new B(new V(.56,.08,.54),n);i.position.y=.46;let a=new B(new V(.56,.52,.08),n);a.position.set(0,.74,-.24);let s=new B(new H(.05,.06,.44,6),e);s.position.y=.22,r.add(i,a,s),o.add(r)}this.group.add(o)}}buildLabDecorations(e,t,n){let r=new U({color:2765892}),i=new z({color:3718648,transparent:!0,opacity:.26,depthWrite:!1}),a=new z({color:8246268,wireframe:!0});for(let e of[-4.8,4.8]){let t=new R;t.position.set(e,0,-10.4);let n=new B(new H(.66,.72,.45,12),r);n.position.y=.225;let o=new B(new H(.68,.68,.42,12),r);o.position.y=4.35;let s=new B(new H(.56,.56,3.8,12),i);s.position.y=2.3;let c=new B(new Zi(.32,0),a);c.position.y=2.3,this.floatingProps.push(c),t.add(n,o,s,c),this.group.add(t)}let o=new z({map:this.createMonitorTexture()}),s=new U({color:1976635}),c=(e,t,n,r)=>{let i=new R;i.position.set(e,t,n),i.rotation.y=r;let a=new B(new V(2.4,1.35,.14),s),c=new B(new Qi(2.15,1.12),o);c.position.z=.08,i.add(a,c),this.group.add(i)};c(-e/2+.56,2.75,-6.2,Math.PI*.5),c(-5.8,2.75,t/2-.56,Math.PI),c(5.8,2.75,t/2-.56,Math.PI);let l=new U({color:3359061}),u=new U({color:3114330});for(let[e,t]of[[-9.6,10.6],[9.6,10.6],[-9.6,3.5]]){let n=new R;n.position.set(e,0,t);let r=new B(new H(.34,.24,.56,8),l);r.position.y=.28;let i=new B(new Yi(.42,0),u);i.position.y=.88;let a=new B(new Yi(.28,0),u);a.position.set(.16,1.25,-.08),n.add(r,i,a),this.group.add(n)}}buildFiringRange(e){let t=new R,n=2.5,r=new U({color:1976635}),i=new B(new V(1.2,3.9,.32),r);i.position.set(-11,1.95,3);let a=i.clone();a.position.z=7.4;let o=new B(new Qi(3.8,.62),new z({map:this.createSignTexture(`TRAINING RANGE // 試煉靶場`,`#0f172a`,`#4ade80`)}));o.rotation.y=Math.PI*.5,o.position.set(-10.42,4.35,5.2),t.add(i,a,o);let s=new B(new V(.9,1.15,.9),r);s.position.set(-7.6,.575,2);let c=new B(new Qi(1.1,.65),new z({map:this.createSignTexture(`SKILL TREE [K]`,`#1e1b4b`,`#c084fc`)}));c.rotation.y=Math.PI*.5,c.position.set(-7.1,1.48,2);let l=new B(new Zi(.22,0),new z({color:0xc084fc,wireframe:!0}));l.position.set(-7.6,1.65,2),this.floatingProps.push(l),t.add(s,c,l);let u=this.createTileTexture(`#27303a`,`#1b222a`,16);u.repeat.set(13,8.5);let d=new B(new Qi(26,17),new U({map:u}));d.rotation.x=-Math.PI/2,d.position.set(-24,.004,n);let f=new B(new Qi(26,17),new U({color:1449254}));f.rotation.x=Math.PI/2,f.position.set(-24,e,n),t.add(d,f);let p=this.createLabPanelTexture();p.repeat.set(6,2);let m=new U({map:p}),h=new B(new V(1,e,17),m);h.position.set(-37,e*.5,n);let g=new B(new V(26,e,1),m);g.position.set(-24,e*.5,-6);let _=new B(new V(26,e,1),m);_.position.set(-24,e*.5,11),t.add(h,g,_);let v=new z({color:0xfacc15}),y=new z({color:4906624});for(let[e,r]of[[-15.5,!0],[-20.5,!1],[-25.5,!1],[-30.5,!1],[-34.5,!0]]){let i=new B(new Qi(.18,14.6),r?v:y);i.rotation.x=-Math.PI/2,i.position.set(e,.02,n),t.add(i)}let b=new U({color:4674921}),x=new U({color:3359061});for(let n of[-1.2,6.6]){let r=new B(new V(1.5,e,1.5),b);r.position.set(-22.5,e*.5,n);let i=new B(new V(1.68,.45,1.68),x);i.position.set(-22.5,.225,n),t.add(r,i)}let S=new B(new V(2.2,1.05,1.2),r);S.position.set(-14.2,.525,9.6);let C=new B(new Qi(1.9,.65),new z({map:this.createSignTexture(`RANGE CTRL // Lv.1-3`,`#052e16`,`#4ade80`)}));C.rotation.y=Math.PI,C.position.set(-14.2,1.48,9.05),t.add(S,C);let w=new z({color:0xdbeafe});for(let r of[-17.5,-24.5,-31.5]){let i=new B(new V(.35,.12,13),w);i.position.set(r,e-.1,n),t.add(i)}let T=new Ya(0xe0f2fe,2.2,26,1.35);T.position.set(-19,e-1.1,n);let E=new Ya(0xe0f2fe,2.2,26,1.35);E.position.set(-31,e-1.1,n),t.add(T,E),this.group.add(t)}createTileTexture(e,t,n){let r=document.createElement(`canvas`);r.width=n,r.height=n;let i=r.getContext(`2d`);i.fillStyle=e,i.fillRect(0,0,n,n),i.strokeStyle=t,i.lineWidth=2,i.strokeRect(0,0,n,n);let a=new Hi(r);return a.wrapS=ee,a.wrapT=ee,a.magFilter=P,a.minFilter=P,a}createLabPanelTexture(){let e=document.createElement(`canvas`);e.width=64,e.height=64;let t=e.getContext(`2d`);t.fillStyle=`#5c6674`,t.fillRect(0,0,64,64),t.strokeStyle=`#3f4754`,t.lineWidth=3,t.strokeRect(2,2,60,60),t.fillStyle=`#4a5362`,t.fillRect(6,42,52,16);let n=new Hi(e);return n.wrapS=ee,n.wrapT=ee,n.magFilter=P,n.minFilter=P,n}createSignTexture(e,t,n){let r=document.createElement(`canvas`);r.width=256,r.height=64;let i=r.getContext(`2d`);i.fillStyle=t,i.fillRect(0,0,256,64),i.strokeStyle=n,i.lineWidth=4,i.strokeRect(3,3,250,58),i.fillStyle=n,i.font=`bold 18px Consolas, monospace`,i.textAlign=`center`,i.textBaseline=`middle`,i.fillText(e,128,33);let a=new Hi(r);return a.magFilter=P,a.minFilter=P,a}createMonitorTexture(){let e=document.createElement(`canvas`);e.width=128,e.height=64;let t=e.getContext(`2d`);t.fillStyle=`#0b1220`,t.fillRect(0,0,128,64),t.strokeStyle=`#1e3a5f`,t.lineWidth=1;for(let e=0;e<128;e+=16)t.beginPath(),t.moveTo(e,0),t.lineTo(e,64),t.stroke();t.strokeStyle=`#38bdf8`,t.lineWidth=2,t.beginPath(),t.moveTo(6,44),t.lineTo(28,30),t.lineTo(48,38),t.lineTo(72,18),t.lineTo(96,26),t.lineTo(120,14),t.stroke(),t.fillStyle=`#fbbf24`,t.fillRect(8,8,36,5);let n=new Hi(e);return n.magFilter=P,n.minFilter=P,n}},Pl={SWEEP_R2L:{id:`SWEEP_R2L`,label:`橫掃`,damageMult:1,staggerMult:1,knockUp:0,maxSweepRad:1.35,wallReachFactor:1.04,slashTiltZ:.08,slashDir:1},DIAG_DOWN_L2R:{id:`DIAG_DOWN_L2R`,label:`左斜劈`,damageMult:1.08,staggerMult:1.05,knockUp:0,maxSweepRad:.94,wallReachFactor:.88,slashTiltZ:-.78,slashDir:-1},FLIP_UPPERCUT:{id:`FLIP_UPPERCUT`,label:`反手上挑`,damageMult:.96,staggerMult:1.4,knockUp:6.4,maxSweepRad:.56,wallReachFactor:.72,slashTiltZ:.68,slashDir:1},DIAG_DOWN_R2L:{id:`DIAG_DOWN_R2L`,label:`右斜劈`,damageMult:1.12,staggerMult:1.1,knockUp:0,maxSweepRad:.94,wallReachFactor:.88,slashTiltZ:.78,slashDir:1},OVERHEAD_SLAM:{id:`OVERHEAD_SLAM`,label:`震地重砸`,damageMult:1,staggerMult:1,knockUp:4.8,maxSweepRad:.28,wallReachFactor:.55,slashTiltZ:0,slashDir:1}},Fl=[{slotIndex:0,shape:`needle`,color:3718648,trailColor:3718648,offsetX:-.22,offsetY:.02,offsetZ:-.08,bobPhase:0,damageMult:1,speedMult:1.08},{slotIndex:1,shape:`prism`,color:959977,trailColor:3718648,offsetX:-.14,offsetY:.17,offsetZ:-.04,bobPhase:1.3,damageMult:1.1,speedMult:.98},{slotIndex:2,shape:`gemini_star`,color:8490232,trailColor:6333946,offsetX:.01,offsetY:.25,offsetZ:-.06,bobPhase:2.5,damageMult:1.18,speedMult:1.05},{slotIndex:3,shape:`ring_dart`,color:6333946,trailColor:6333946,offsetX:.14,offsetY:.19,offsetZ:-.1,bobPhase:3.8,damageMult:1,speedMult:1.12},{slotIndex:4,shape:`star_lance`,color:9684477,trailColor:9684477,offsetX:.21,offsetY:.05,offsetZ:-.05,bobPhase:5.1,damageMult:1.14,speedMult:1.02},{slotIndex:5,shape:`spear`,color:2282478,trailColor:2282478,offsetX:-.31,offsetY:.15,offsetZ:-.12,bobPhase:.7,damageMult:1.08,speedMult:1.06},{slotIndex:6,shape:`gemini_star`,color:0xa78bfa,trailColor:8490232,offsetX:-.18,offsetY:.31,offsetZ:-.09,bobPhase:1.9,damageMult:1.2,speedMult:1.04},{slotIndex:7,shape:`ring_dart`,color:3718648,trailColor:8246268,offsetX:.19,offsetY:.31,offsetZ:-.09,bobPhase:3.1,damageMult:1.08,speedMult:1.1},{slotIndex:8,shape:`prism`,color:0xc084fc,trailColor:0xa78bfa,offsetX:.31,offsetY:.16,offsetZ:-.12,bobPhase:4.3,damageMult:1.12,speedMult:1},{slotIndex:9,shape:`gemini_star`,color:0xf472b6,trailColor:0xc084fc,offsetX:.01,offsetY:.38,offsetZ:-.11,bobPhase:5.6,damageMult:1.25,speedMult:1.08}],Il={warhammer:{id:`warhammer`,name:`雙手重錘`,twoHanded:!0,lightCombo:[`SWEEP_R2L`,`DIAG_DOWN_L2R`,`FLIP_UPPERCUT`,`DIAG_DOWN_R2L`],light:{damage:48,staggerPower:74,guardBreak:!1,ignoreRecoil:!1,range:2.15,arcCos:.05,windup:.24,active:.13,recovery:.42,recoilDuration:.28,knockback:12.5,hitstop:.115,shake:.36,fovPunch:5.6,chargeMinHold:.16,chargeMaxTime:.75,chargeDamageMult:1.85,chargeStaggerMult:1.75,chargeKnockbackMult:1.45,aoeRadius:0,aoeDamage:0,aoeStagger:0,aoeKnockback:0,aoeKnockUp:0,aoeCooldown:0},heavy:{damage:86,staggerPower:130,guardBreak:!0,ignoreRecoil:!0,range:2.4,arcCos:.45,windup:.44,active:.14,recovery:.62,recoilDuration:.26,knockback:15.5,hitstop:.14,shake:.54,fovPunch:9,chargeMinHold:0,chargeMaxTime:0,chargeDamageMult:1,chargeStaggerMult:1,chargeKnockbackMult:1,aoeRadius:4.8,aoeDamage:68,aoeStagger:105,aoeKnockback:14,aoeKnockUp:4.8,aoeCooldown:2.2}},axe:{id:`axe`,name:`手斧`,twoHanded:!1,lightCombo:[`DIAG_DOWN_R2L`,`DIAG_DOWN_L2R`,`FLIP_UPPERCUT`],light:{damage:25,staggerPower:30,guardBreak:!1,ignoreRecoil:!1,range:1.72,arcCos:.3,windup:.07,active:.08,recovery:.15,recoilDuration:.12,knockback:4.8,hitstop:.048,shake:.14,fovPunch:2.2,chargeMinHold:.16,chargeMaxTime:.48,chargeDamageMult:1.6,chargeStaggerMult:1.55,chargeKnockbackMult:1.35,aoeRadius:0,aoeDamage:0,aoeStagger:0,aoeKnockback:0,aoeKnockUp:0,aoeCooldown:0},heavy:{damage:54,staggerPower:70,guardBreak:!0,ignoreRecoil:!0,range:1.95,arcCos:.42,windup:.22,active:.1,recovery:.3,recoilDuration:.16,knockback:9,hitstop:.085,shake:.28,fovPunch:4.6,chargeMinHold:0,chargeMaxTime:0,chargeDamageMult:1,chargeStaggerMult:1,chargeKnockbackMult:1,aoeRadius:3.5,aoeDamage:46,aoeStagger:65,aoeKnockback:9.5,aoeKnockUp:2.6,aoeCooldown:1.8}}},Ll={outboundSpeed:28,returnSpeed:35,maxRange:17.5,hoverDuration:1.05,outboundDamage:34,returnDamage:44,stagger:60,knockback:8.5,returnPull:6.5,enemyHitRadius:1.05,magicHitRadius:1.6,ricochetSearchRadius:28,ricochetDamageMult:2,ricochetStagger:48,conductorRadius:16.5,conductorDamage:24,conductorStun:3.2},Rl={snap_bolts:{id:`snap_bolts`,name:`蜉蝣遺物`,maxCharges:10,snapDuration:.22,fireCooldown:.135,reloadCooldown:1.3,boltSpeed:44,boltDamage:20,boltStagger:18},chain_lightning:{id:`chain_lightning`,name:`雷霆擊`,castRange:18,beamRange:16.5,holdThreshold:.18,regenDelay:.42}},zl={WALL:{type:`WALL`,label:`撞牆碎顱`,goldBonus:50,healAmount:20,duration:.94,beat1At:.32,beat2At:.68,idealDist:1.22,hitstop:.16,shake:.64,fovPunch:14,lungeDistance:1.3,camPitchOffset:.04,camRollOffset:.16},TABLE:{type:`TABLE`,label:`壓桌碎首`,goldBonus:45,healAmount:18,duration:1.06,beat1At:.26,beat2At:.7,idealDist:1.22,hitstop:.16,shake:.58,fovPunch:13,lungeDistance:1.2,camPitchOffset:-.24,camRollOffset:-.12},BACK:{type:`BACK`,label:`背砸擊飛`,goldBonus:45,healAmount:18,duration:1.12,beat1At:.25,beat2At:.7,idealDist:1.3,hitstop:.165,shake:.62,fovPunch:15,lungeDistance:1.25,camPitchOffset:.06,camRollOffset:.18},HEAD:{type:`HEAD`,label:`左劈碎首`,goldBonus:45,healAmount:18,duration:1.1,beat1At:.25,beat2At:.7,idealDist:1.36,hitstop:.165,shake:.62,fovPunch:14,lungeDistance:1.2,camPitchOffset:-.22,camRollOffset:-.14},LEG:{type:`LEG`,label:`碎踵飛顱`,goldBonus:40,healAmount:18,duration:1.04,beat1At:.25,beat2At:.68,idealDist:1.22,hitstop:.155,shake:.56,fovPunch:14,lungeDistance:1.25,camPitchOffset:.18,camRollOffset:.1},FRONT:{type:`FRONT`,label:`斷腿壓顱`,goldBonus:40,healAmount:18,duration:1.2,beat1At:.25,beat2At:.7,idealDist:1.28,hitstop:.17,shake:.66,fovPunch:15,lungeDistance:1.2,camPitchOffset:-.26,camRollOffset:.08}};function Bl(e,t,n){return e+(t-e)*n}function G(e,t,n){return{x:Bl(e.x,t.x,n),y:Bl(e.y,t.y,n),z:Bl(e.z,t.z,n),rx:Bl(e.rx,t.rx,n),ry:Bl(e.ry,t.ry,n),rz:Bl(e.rz,t.rz,n),headTwist:Bl(e.headTwist,t.headTwist,n)}}var Vl=class{root=new R;rightHandRig=new R;warhammerRoot;warhammerWeaponBody;warhammerLeftGripHand;warhammerRightWrist;warhammerLeftWrist;warhammerChargeMat;axeMesh;axeRightWrist;axeChargeMat;reaperScytheRoot;reaperScytheLeftHand;reaperScytheRightWrist;reaperScytheLeftWrist;rightIkArm;leftIkArm;tmpVecA=new L;tmpVecB=new L;tmpVecC=new L;tmpVecD=new L;tmpVecE=new L;tmpMat4=new Sn;tmpQuat=new Zt;unitNegY=new L(0,-1,0);cardCastRig=new R;castLeftHand;castRightHand;castEmbraceShells=new R;castBlackHoleOrb=new R;castEnergyCore;castEnergyCoreMat;leftHandRig=new R;leftArmMesh;boltSlotGroups=[];boltSlotGeminiGroups=[];boltSlotScales=Fl.map(()=>0);lightningCore;lightningCoreMat;armLightningGroup=new R;armLightningLines=[];armLightningRings=[];palmAuraRing;palmAuraMat;arcJitterAccum=0;swayTime=0;leftMagicVisibility=0;oneHandBlend=0;lagX=0;lagY=0;vertLag=0;constructor(e){e.add(this.root),this.rightHandRig.rotation.order=`YXZ`;let t=this.createWarhammerMesh();this.warhammerRoot=t.root,this.warhammerWeaponBody=t.weaponBody,this.warhammerLeftGripHand=t.leftGripHand,this.warhammerRightWrist=t.rightWrist,this.warhammerLeftWrist=t.leftWrist,this.warhammerChargeMat=t.chargeMat;let n=this.createAxeMesh();this.axeMesh=n.group,this.axeRightWrist=n.rightWrist,this.axeChargeMat=n.chargeMat;let r=this.createReaperScytheMesh();this.reaperScytheRoot=r.root,this.reaperScytheLeftHand=r.leftHand,this.reaperScytheRightWrist=r.rightWrist,this.reaperScytheLeftWrist=r.leftWrist,this.reaperScytheRoot.visible=!1,this.rightHandRig.add(this.warhammerRoot,this.axeMesh,this.reaperScytheRoot),this.root.add(this.rightHandRig),this.rightIkArm=this.createIkArmRig(!0),this.leftIkArm=this.createIkArmRig(!1),this.root.add(this.rightIkArm.root,this.leftIkArm.root),this.castLeftHand=this.createLeftHandMesh(),this.castRightHand=this.createLeftHandMesh(),this.castRightHand.scale.x=-1,this.cardCastRig.add(this.castLeftHand,this.castRightHand);let i=new z({color:0xf97316}),a=new z({color:0xfef08a});for(let e=0;e<7;e++){let t=(e-3)/3,n=new R,r=new B(new H(.018,.022,.14,6),i);r.rotation.x=Math.PI*.5;let o=new B(new qi(.02,.06,6),a);o.rotation.x=-Math.PI*.5,o.position.z=-.1,n.add(r,o),n.position.set(t*.34,Math.cos(t*1.2)*.11+.02,-.08-Math.abs(t)*.05),this.castEmbraceShells.add(n)}this.castEmbraceShells.visible=!1;let o=new B(new ea(.075,10,8),new z({color:328202})),s=new B(new ta(.115,.011,5,16),new z({color:0xa855f7})),c=new B(new ta(.145,.008,5,16),new z({color:0xf472b6}));c.rotation.x=Math.PI*.45,this.castBlackHoleOrb.add(o,s,c),this.castBlackHoleOrb.visible=!1,this.castEnergyCoreMat=new z({color:3718648,wireframe:!0}),this.castEnergyCore=new B(new Xi(.1,0),this.castEnergyCoreMat),this.castEnergyCore.visible=!1,this.cardCastRig.add(this.castEmbraceShells,this.castBlackHoleOrb,this.castEnergyCore),this.cardCastRig.visible=!1,this.root.add(this.cardCastRig),this.leftArmMesh=this.createLeftHandMesh(),this.leftArmMesh.scale.setScalar(1.16),this.leftHandRig.add(this.leftArmMesh);for(let e of Fl){let t=this.createFloatingBoltMesh(e.shape,e.color);t.visible=!1,this.leftHandRig.add(t),this.boltSlotGroups.push(t);let n=this.createFloatingBoltMesh(`gemini_star`,e.color);n.visible=!1,this.leftHandRig.add(n),this.boltSlotGeminiGroups.push(n)}this.lightningCoreMat=new z({color:8246268,wireframe:!0}),this.lightningCore=new B(new Xi(.068,0),this.lightningCoreMat),this.lightningCore.position.set(.04,.12,-.1),this.leftHandRig.add(this.lightningCore),this.palmAuraMat=new z({color:4906624,transparent:!0,opacity:.65,side:2}),this.palmAuraRing=new B(new ta(.085,.008,5,16),this.palmAuraMat),this.palmAuraRing.position.set(.02,.08,-.08),this.palmAuraRing.visible=!1,this.leftHandRig.add(this.palmAuraRing);let l=[8246268,0xfef08a,0xc084fc,0xe0f2fe];for(let e=0;e<4;e++){let t=[];for(let e=0;e<14;e++)t.push(new L);let n=new zi(new $r().setFromPoints(t),new ji({color:l[e]}));this.armLightningLines.push(n),this.armLightningGroup.add(n)}for(let e=0;e<2;e++){let t=new B(new ta(.125+e*.025,.008,5,18),new z({color:e===0?3718648:0xfde047}));t.position.set(-.04-e*.03,-.05-e*.04,.22+e*.22),this.armLightningRings.push(t),this.armLightningGroup.add(t)}this.armLightningGroup.visible=!1,this.leftHandRig.add(this.armLightningGroup),this.root.add(this.leftHandRig)}getBoltSlotWorldPos(e){let t=this.boltSlotGeminiGroups[e],n=this.boltSlotGroups[e],r=t&&t.visible?t:n;if(!r||!this.leftHandRig.visible)return null;let i=new L;return r.getWorldPosition(i),i}getLeftPalmWorldPos(){if(!this.leftHandRig.visible)return null;let e=new L;return this.lightningCore.getWorldPosition(e),e}update(e){let t=e.weaponId===`warhammer`,n=Math.max(0,Math.min(1,e.chargeRatio??0)),r=t?1:.45,i=Math.max(-.14,Math.min(.14,-e.lookDX*.0022*r)),a=Math.max(-.1,Math.min(.1,e.lookDY*.0018*r)),o=Math.max(-.14,Math.min(.1,-e.playerVy*.015*r)),s=Math.min(1,(t?6.5:14)*e.dt);this.lagX+=(i-this.lagX)*s,this.lagY+=(a-this.lagY)*s,this.vertLag+=(o-this.vertLag)*s,this.swayTime+=e.dt*(e.moveSpeed>.6?6.6:1.5);let c=e.isSliding?.008:Math.min(.03,e.moveSpeed*.0028),l=Math.cos(this.swayTime*.5)*c,u=Math.abs(Math.sin(this.swayTime))*c*.85;if(e.fieldCastMode&&e.fieldCastMode){this.leftHandRig.visible=!1,this.rightHandRig.visible=!1,this.rightIkArm.root.visible=!1,this.leftIkArm.root.visible=!1,this.updateFieldCardCastPose(e.fieldCastMode,e.fieldCastProgress??0);return}this.cardCastRig.visible=!1;let d=!!e.reaperScytheActive,f=t||d,p=!this.updateLeftHandMagic(e,l,u)&&!this.leftHandRig.visible&&!e.isHoldingProp&&!e.isWeaponThrown;this.warhammerLeftGripHand.visible=p,this.reaperScytheLeftHand.visible=p;let m=+(!p&&e.meleePhase===`IDLE`&&!d);this.oneHandBlend+=(m-this.oneHandBlend)*Math.min(1,12*e.dt);let h=e.isHoldingProp||e.isWeaponThrown&&!d;this.rightHandRig.visible=!h,this.reaperScytheRoot.visible=d,this.warhammerRoot.visible=!d&&t,this.axeMesh.visible=!d&&!t;let g=e.isExecuting&&(e.execProgress??0)>.3&&(e.execProgress??0)<.78?Math.min(1,((e.execProgress??0)-.3)*2.5):e.isAerialDiving?1:n;if(this.updateChargeGlow(e.meleePhase,g),!h){let t=e.isAerialDiving?{x:.08,y:-.34,z:-.96,rx:.68,ry:.04,rz:.05,headTwist:0}:f?this.computeWarhammerPose(e,l,u,n):this.computeAxePose(e,l,u,n),r=e.isExecuting?0:e.meleePhase===`IDLE`?1:.24;this.rightHandRig.position.set(t.x+this.lagX*r,t.y+(this.lagY+this.vertLag)*r,t.z),this.rightHandRig.rotation.set(t.rx+this.vertLag*.75*r,t.ry+this.lagX*1.35*r,t.rz-this.lagX*.85*r),this.warhammerWeaponBody.rotation.y=t.headTwist}if(h)this.rightIkArm.root.visible=!1,this.leftIkArm.root.visible=!1;else{this.rightHandRig.updateMatrix(),this.rightHandRig.updateMatrixWorld(!0),this.root.updateMatrixWorld(!0);let e=d?this.reaperScytheRightWrist:t?this.warhammerRightWrist:this.axeRightWrist;if(this.solveIkArmToSocket(this.rightIkArm,e,!0),f&&p){let e=d?this.reaperScytheLeftWrist:this.warhammerLeftWrist;this.solveIkArmToSocket(this.leftIkArm,e,!1)}else this.leftIkArm.root.visible=!1}}createIkArmRig(e){let t=e?1:-1,n=new R,r=new U({color:1646376}),i=new U({color:2963272}),a=new U({color:6056832}),o=new U({color:0xc99c3e}),s=new z({color:3718648}),c=.64,l=.64,u=new R,d=new B(new H(.118,.102,c,10),r);d.position.y=-.32;let f=new B(new H(.128,.114,c*.58,8,1,!1,-1,2),i);f.rotation.y=t>0?Math.PI*.5:-Math.PI*.5,f.position.set(t*.015,-.64*.45,0),u.add(d,f);let p=new R,m=new B(new ea(.19,10,8,0,Math.PI*2,0,Math.PI*.68),i);m.rotation.z=-t*.55;let h=new B(new ta(.186,.016,5,14,Math.PI*1.15),o);h.rotation.y=Math.PI*.5,h.rotation.z=-t*.3;let g=new B(new H(.19,.175,.12,10,1,!1,-1.1,2.2),a);g.rotation.y=t>0?Math.PI*.5:-Math.PI*.5,g.position.set(t*.025,.05,0),p.add(m,h,g);let _=new B(new Yi(.112,0),i),v=new R,y=new B(new H(.104,.082,l,10),r);y.position.y=-.32;let b=new B(new V(.128,l*.72,.145),i);b.position.set(t*.036,-.64*.52,0);let x=new B(new V(.022,l*.68,.155),o);x.position.set(t*.095,-.64*.52,0);let S=new B(new V(.016,l*.58,.024),s);S.position.set(t*.102,-.64*.52,-.04);let C=new B(new H(.086,.092,.095,10),i);C.position.y=-.585;let w=new B(new ta(.091,.01,5,14),s);w.rotation.x=Math.PI*.5,w.position.y=-.6;let T=new B(new ta(.095,.011,5,12),o);return T.rotation.x=Math.PI*.5,T.position.y=-.55,v.add(y,b,x,S,C,w,T),n.add(p,u,_,v),{root:n,upperArm:u,forearm:v,elbowJoint:_,pauldron:p,upperLen:c,foreLen:l}}solveIkArmToSocket(e,t,n){let r=n?1:-1;e.root.visible=!0,t.getWorldPosition(this.tmpVecA),this.tmpMat4.copy(this.root.matrixWorld).invert(),this.tmpVecA.applyMatrix4(this.tmpMat4);let i=this.tmpVecA,a=Math.max(-.22,Math.min(.22,i.x*.2)),o=this.tmpVecB.set(r*.38+a,-.38,.16),s=this.tmpVecC.copy(i).sub(o),c=Math.max(.12,s.length()),l=this.tmpVecD.copy(s).divideScalar(c),u=e.upperLen+e.foreLen-.01,d=c>u?c/u:1,f=e.upperLen*d,p=e.foreLen*d,m=Math.min(c,f+p-.005),h=Math.max(-1,Math.min(1,(f*f+m*m-p*p)/(2*f*m))),g=Math.sqrt(Math.max(0,1-h*h)),_=this.tmpVecE.set(r*.86,-.62,.04).normalize(),v=_.dot(l);_.addScaledVector(l,-v),_.lengthSq()<1e-5&&_.set(r,-.5,0),_.normalize();let y=o.x+l.x*(f*h)+_.x*(f*g),b=o.y+l.y*(f*h)+_.y*(f*g),x=o.z+l.z*(f*h)+_.z*(f*g);e.pauldron.position.copy(o),e.elbowJoint.position.set(y,b,x),e.upperArm.position.copy(o);let S=this.tmpVecC.set(y-o.x,b-o.y,x-o.z),C=Math.max(.05,S.length());S.divideScalar(C),this.tmpQuat.setFromUnitVectors(this.unitNegY,S),e.upperArm.quaternion.copy(this.tmpQuat),e.upperArm.scale.set(1,C/e.upperLen,1),e.forearm.position.set(y,b,x);let w=this.tmpVecC.set(i.x-y,i.y-b,i.z-x),T=Math.max(.05,w.length());w.divideScalar(T),this.tmpQuat.setFromUnitVectors(this.unitNegY,w),e.forearm.quaternion.copy(this.tmpQuat),e.forearm.scale.set(1,T/e.foreLen,1)}updateChargeGlow(e,t){if(!(e===`CHARGING`||(e===`ACTIVE`||e===`WINDUP`)&&t>.15||t>.25)||t<=.02){this.warhammerChargeMat.emissive.setHex(0),this.axeChargeMat.emissive.setHex(0);return}let n=t>=.98?.82+Math.sin(performance.now()*.028)*.18:t,r=Math.min(1,+n),i=Math.min(1,n*.56),a=Math.min(1,n*.1);this.warhammerChargeMat.emissive.setRGB(r,i,a),this.axeChargeMat.emissive.setRGB(r*.85,i*.45,a*.2)}computeWarhammerPose(e,t,n,r){let i={x:.28+t,y:-.56-n-(e.isSliding?.1:0),z:-.82,rx:-.24,ry:.14,rz:-.34,headTwist:.24},a=G(i,{x:.52+t,y:-.64-n-(e.isSliding?.1:0),z:-.86,rx:-.18,ry:.14,rz:-.16,headTwist:.22},this.oneHandBlend);if(e.isExecuting&&e.execType)return this.computeWarhammerExecutionPose(e.execType,e.execProgress??0,i,e.execWallSide??-1);if(e.meleePhase===`IDLE`)return a;switch(e.swingPattern){case`OVERHEAD_SLAM`:return this.computeWarhammerHeavyPose(e,i);case`DIAG_DOWN_L2R`:return this.computeWarhammerDiagonalPose(e,i,-1,r);case`DIAG_DOWN_R2L`:return this.computeWarhammerDiagonalPose(e,i,1,r);case`FLIP_UPPERCUT`:return this.computeWarhammerFlipUppercutPose(e,i,r);default:return this.computeWarhammerSweepPose(e,i,r)}}computeWarhammerExecutionPose(e,t,n,r=-1){let i=Math.max(0,Math.min(1,t)),a=e=>1-(1-Math.max(0,Math.min(1,e)))**3.2,o=e=>1-(1-Math.max(0,Math.min(1,e)))**4.2,s=e=>Math.max(0,Math.min(1,e))**3.2,c=e=>{let t=Math.max(0,Math.min(1,e));return t*t*(3-2*t)},l=(e,t)=>Math.max(0,Math.min(1,(i-e)/Math.max(.001,t-e)));if(e===`FRONT`){let e={x:.92,y:-.78,z:-.44,rx:-1.36,ry:-1.55,rz:-.18,headTwist:Math.PI*.5},t={x:.42,y:-.72,z:-.82,rx:-1.5,ry:.16,rz:0,headTwist:Math.PI*.5},r={x:-.58,y:-.76,z:-.64,rx:-1.52,ry:1.28,rz:.18,headTwist:Math.PI*.5},u={x:.04,y:-.14,z:-.84,rx:.92,ry:0,rz:.02,headTwist:0},d={x:0,y:-.16,z:-.68,rx:-1.56,ry:0,rz:0,headTwist:0},f={x:0,y:-.34,z:-.86,rx:-1.78,ry:0,rz:0,headTwist:0};if(i<.17)return G(n,e,a(l(0,.17)));if(i<.25)return G(e,t,o(l(.17,.25)));if(i<.34)return G(t,r,a(l(.25,.34)));if(i<.61){let e=G(r,u,c(l(.34,.56)));return i>.52&&(e.x+=Math.sin(i*260)*.008,e.y+=.04*l(.52,.61)),e}if(i<.7)return G(u,d,s(l(.61,.7)));if(i<.85){let e=G(d,f,a(l(.7,.8)));return e.x+=Math.sin(i*320)*.01,e.y+=Math.cos(i*280)*.008,e}return G(f,n,c(l(.85,1)))}if(e===`LEG`){let e={x:.16,y:-.16,z:-.88,rx:.62,ry:-.04,rz:-.04,headTwist:0},t={x:0,y:-.22,z:-1.04,rx:-1.62,ry:0,rz:0,headTwist:0},r={x:0,y:-.32,z:-1.12,rx:-1.72,ry:0,rz:0,headTwist:0},o={x:.06,y:-1.22,z:-.44,rx:-2.18,ry:-.1,rz:-.1,headTwist:Math.PI},u={x:0,y:-.82,z:-.58,rx:-1.35,ry:0,rz:0,headTwist:Math.PI},d={x:-.06,y:-.06,z:-.84,rx:.42,ry:.18,rz:.16,headTwist:Math.PI};if(i<.17)return G(n,e,a(l(0,.17)));if(i<.25)return G(e,t,s(l(.17,.25)));if(i<.34){let e=G(t,r,a(l(.25,.34)));return e.x+=Math.sin(i*300)*.008,e}if(i<.59){let e=G(r,o,c(l(.34,.56)));return e.headTwist=Math.PI*Math.min(1,l(.34,.5)),e}if(i<.68)return G(o,u,s(l(.59,.68)));if(i<.8){let e=G(u,d,a(l(.68,.78)));return e.z-=Math.sin(l(.68,.78)*Math.PI)*.18,e}return G(d,n,c(l(.8,1)))}if(e===`HEAD`){let e={x:.94,y:-.34,z:-.34,rx:-1.24,ry:-1.48,rz:-.26,headTwist:Math.PI*.5},t={x:.48,y:-.34,z:-.68,rx:-1.46,ry:.14,rz:.12,headTwist:Math.PI*.5},r={x:-.62,y:-.58,z:-.56,rx:-1.52,ry:1.24,rz:.36,headTwist:Math.PI*.5},u={x:.04,y:-.14,z:-.84,rx:.92,ry:0,rz:.02,headTwist:0},d={x:0,y:-.24,z:-.66,rx:-1.62,ry:0,rz:0,headTwist:0},f={x:0,y:-.4,z:-.88,rx:-1.82,ry:0,rz:0,headTwist:0};if(i<.17)return G(n,e,a(l(0,.17)));if(i<.25)return G(e,t,o(l(.17,.25)));if(i<.35)return G(t,r,a(l(.25,.35)));if(i<.61){let e=G(r,u,c(l(.35,.56)));return i>.52&&(e.x+=Math.sin(i*260)*.008),e}if(i<.7)return G(u,d,s(l(.61,.7)));if(i<.85){let e=G(d,f,a(l(.7,.8)));return e.x+=Math.sin(i*330)*.011,e.y+=Math.cos(i*290)*.008,e}return G(f,n,c(l(.85,1)))}if(e===`BACK`){let e={x:.22,y:-.22,z:-.82,rx:.52,ry:-.1,rz:-.12,headTwist:0},t={x:0,y:-.34,z:-.84,rx:-1.62,ry:0,rz:0,headTwist:0},r={x:.96,y:-.62,z:-.34,rx:-1.36,ry:-1.68,rz:-.16,headTwist:Math.PI*.5},u={x:.42,y:-.6,z:-.78,rx:-1.52,ry:.14,rz:.04,headTwist:Math.PI*.5},d={x:-.94,y:-.48,z:-.48,rx:-1.42,ry:1.66,rz:.24,headTwist:Math.PI*.5};if(i<.17)return G(n,e,a(l(0,.17)));if(i<.25)return G(e,t,s(l(.17,.25)));if(i<.34)return t;if(i<.61){let e=G(t,r,c(l(.34,.56)));return i>.52&&(e.y+=Math.sin(i*260)*.008),e}if(i<.7)return G(r,u,o(l(.61,.7)));if(i<.83){let e=G(u,d,a(l(.7,.8)));return e.z-=Math.sin(l(.7,.8)*Math.PI)*.24,e}return G(d,n,c(l(.83,1)))}if(e===`WALL`){let e=r===1?-1:1,t={x:e*.9,y:-.36,z:-.32,rx:-1.32,ry:-e*1.52,rz:-e*.16,headTwist:e*Math.PI*.5},s={x:e*.36,y:-.36,z:-.58,rx:-1.46,ry:e*.18,rz:0,headTwist:e*Math.PI*.5},u={x:e*.78,y:-.35,z:-.38,rx:-1.38,ry:-e*1.08,rz:-e*.1,headTwist:e*Math.PI*.5},d={x:e*.28,y:-.36,z:-.68,rx:-1.48,ry:e*.34,rz:0,headTwist:e*Math.PI*.5};if(i<.23)return G(n,t,a(l(0,.23)));if(i<.32)return G(t,s,o(l(.23,.32)));if(i<.42){let e={...s};return e.x+=Math.sin(i*300)*.01,e}if(i<.59)return G(s,u,c(l(.42,.56)));if(i<.68)return G(u,d,o(l(.59,.68)));if(i<.84){let e={...d};return e.x+=Math.sin(i*340)*.012,e.y+=Math.cos(i*290)*.008,e}return G(d,n,c(l(.84,1)))}let u={x:.14,y:-.4,z:-.78,rx:-1.46,ry:.04,rz:-.06,headTwist:0},d={x:.04,y:-.14,z:-.84,rx:.9,ry:0,rz:.02,headTwist:0},f={x:0,y:-.22,z:-.68,rx:-1.6,ry:0,rz:0,headTwist:0},p={x:0,y:-.36,z:-.84,rx:-1.8,ry:0,rz:0,headTwist:0};if(i<.26)return G(n,u,a(l(0,.26)));if(i<.61)return G(u,d,c(l(.26,.56)));if(i<.7)return G(d,f,s(l(.61,.7)));if(i<.85){let e=G(f,p,a(l(.7,.8)));return e.x+=Math.sin(i*320)*.01,e}return G(p,n,c(l(.85,1)))}computeWarhammerSweepPose(e,t,n){let r=Math.PI*.5,i={x:.46+n*.1,y:-.62-n*.07,z:-.76+n*.08,rx:-.52-n*.24,ry:-.54-n*.26,rz:-.68-n*.18,headTwist:r*.65},a={x:.76,y:-.76,z:-.56,rx:-1.32,ry:-1.38,rz:-.24,headTwist:r},o={x:-.92,y:-.72,z:-.48,rx:-1.48,ry:1.52,rz:.28,headTwist:r},s=n>.05?G(i,a,.35):a;return this.resolveStandardPhases(e,t,i,a,o,e=>{let t=1-(1-e)**3.6,n=G(s,o,t),r=Math.sin(t*Math.PI);return n.y+=r*.3,n.z-=r*.28,n.rx-=r*.1,n},1,n)}computeWarhammerDiagonalPose(e,t,n,r){let i=n*.72,a={x:n*(.4+r*.06),y:-.44+r*.04,z:-.86+r*.04,rx:.14+r*.16,ry:-n*(.48+r*.16),rz:-n*(.64+r*.1),headTwist:i},o={x:n*.62,y:-.42,z:-.88,rx:.3,ry:-n*.76,rz:-n*.76,headTwist:i},s={x:-n*.74,y:-.98,z:-.72,rx:-1.68,ry:n*1.04,rz:n*.76,headTwist:i},c=r>.05?a:o;return this.resolveStandardPhases(e,t,a,o,s,e=>{let t=1-(1-e)**3.4,n=G(c,s,t);return n.z-=Math.sin(t*Math.PI)*.28,n},n,r)}computeWarhammerFlipUppercutPose(e,t,n){let r={x:.36+n*.06,y:-.74-n*.08,z:-.82+n*.04,rx:-1.32-n*.18,ry:-.38-n*.12,rz:-.48-n*.08,headTwist:Math.PI},i={x:.44,y:-1.04,z:-.64,rx:-1.88,ry:-.58,rz:-.54,headTwist:Math.PI},a={x:-.38,y:-.26,z:-.98,rx:-.14,ry:.58,rz:.52,headTwist:Math.PI},o=n>.05?r:i,s=e=>{let t=1-(1-e)**3.5,n=G(o,a,t);return n.z-=Math.sin(t*Math.PI)*.26,n},c=Math.max(0,Math.min(1,e.phaseProgress));if(e.meleePhase===`CHARGING`){let e=Math.min(1,n*1.35),i=G(t,r,1-(1-e)**3);i.headTwist=Math.PI*Math.min(1,e*1.15);let a=performance.now()*.001;if(i.y+=Math.sin(a*2.6)*.004,n>.65){let e=(n-.65)*.0065;i.x+=Math.sin(a*44)*e,i.y+=Math.cos(a*51)*e*.7}return i}if(e.meleePhase===`WINDUP`){let e=G(t,i,1-(1-c)**2.2);return e.headTwist=Math.PI*Math.min(1,c*1.3),e.y-=Math.sin(c*Math.PI)*.12,e}if(e.meleePhase===`ACTIVE`)return s(c);if(e.meleePhase===`CLEAVE`){let n=e.cleaveDepth??.6,r=Math.min(1,e.impactActiveT+.16+n*.26),i=s(e.impactActiveT),a=s(r);if(a.z-=n*.16,a.y+=n*.06,c<.45){let e=c/.45,t=G(i,a,1-(1-e)**1.45);return t.x+=Math.sin(e*Math.PI*3)*.014*n,t}let o=(c-.45)/.55;return G(a,t,o*o*(3-2*o))}if(e.meleePhase===`RECOIL`){let n=s(e.impactActiveT),r={...n,x:n.x+.16,y:n.y-.18,z:n.z+.2,rx:n.rx-.36};if(c<.34){let e=c/.34,t=Math.sin(e*Math.PI*6)*.032*(1-e),i=G(n,r,1-(1-e)**2);return i.x+=t,i}let i=(c-.34)/.66;return G(r,t,i*i*(3-2*i))}return G(a,t,c*c*(3-2*c))}resolveStandardPhases(e,t,n,r,i,a,o,s){let c=Math.max(0,Math.min(1,e.phaseProgress));if(e.meleePhase===`CHARGING`){let e=G(t,n,1-(1-Math.min(1,s*1.35))**3),r=performance.now()*.001;if(e.y+=Math.sin(r*2.6)*.0045,e.z+=Math.sin(r*2.6)*.003,s>.65){let t=(s-.65)*.0065;e.x+=Math.sin(r*46)*t,e.y+=Math.cos(r*53)*t*.7}return e}if(e.meleePhase===`WINDUP`){let e=G(t,r,1-(1-c)**2.2);return e.y-=Math.sin(c*Math.PI)*.1,e}if(e.meleePhase===`ACTIVE`)return a(c);if(e.meleePhase===`CLEAVE`){let n=e.cleaveDepth??.6,r=Math.min(1,e.impactActiveT+.15+n*.3),i=a(e.impactActiveT),s=a(r);if(s.z-=n*.18,s.y-=n*.14,s.rx-=n*.12,c<.46){let e=c/.46,t=G(i,s,1-(1-e)**1.45),n=Math.sin(e*Math.PI*4)*.014*(1-e);return t.y+=n,t.x-=o*n*.8,t}let l=(c-.46)/.54;return G(s,t,l*l*(3-2*l))}if(e.meleePhase===`RECOIL`){let n=a(e.impactActiveT),r={x:n.x+o*.25,y:n.y-.08,z:n.z+.22,rx:n.rx+.18,ry:n.ry-o*.46,rz:n.rz-o*.16,headTwist:n.headTwist};if(c<.34){let e=c/.34,t=Math.sin(e*Math.PI*7)*.038*(1-e),i=G(n,r,1-(1-e)**2);return i.x+=t,i.ry+=t*2.6,i}let i=(c-.34)/.66;return G(r,t,i*i*(3-2*i))}if(c<.28){let e=1-(1-c/.28)**2;return{...i,x:i.x-o*.06*e,y:i.y-.24*e,rx:i.rx-.14*e}}let l={...i,x:i.x-o*.06,y:i.y-.24,rx:i.rx-.14},u=(c-.28)/.72;return G(l,t,u*u*(3-2*u))}computeWarhammerHeavyPose(e,t){let n={x:.3,y:-.94,z:-.78,rx:-.35,ry:.08,rz:-.18,headTwist:0},r={x:.14,y:-.54,z:-1.04,rx:.52,ry:.04,rz:.06,headTwist:0},i={x:.02,y:-.86,z:-.82,rx:-1.66,ry:0,rz:0,headTwist:0},a=Math.max(0,Math.min(1,e.phaseProgress));if(e.meleePhase===`WINDUP`){if(a<.22)return G(t,n,a/.22);let e=G(n,r,1-(1-(a-.22)/.78)**2.2);if(a>.7){let t=(a-.7)/.3;e.x+=Math.sin(a*58)*.018*t,e.y+=Math.cos(a*48)*.014*t}return e}if(e.meleePhase===`ACTIVE`){let e=G(r,i,1-(1-a)**3.2);return e.z-=Math.sin(a*Math.PI)*.22,e}if(e.meleePhase===`CLEAVE`){let n=e.cleaveDepth??.8,o=G(r,i,e.impactActiveT),s={...i,y:i.y-.14*n,z:i.z-.16*n,rx:i.rx-.16*n};if(a<.42)return G(o,s,1-(1-a/.42)**1.6);let c=(a-.42)/.58;return G(s,t,c*c*(3-2*c))}if(e.meleePhase===`RECOIL`){let n=G(r,i,e.impactActiveT),o={...n,y:n.y+.22,z:n.z+.2,rx:n.rx+.45};return a<.35?G(n,o,a/.35):G(o,t,(a-.35)/.65)}if(a<.28){let e=a/.28,t={...i};return t.y-=Math.sin(e*Math.PI)*.09,t.rx-=Math.sin(e*Math.PI)*.1,t}let o=(a-.28)/.72;return G(i,t,o*o*(3-2*o))}computeAxePose(e,t,n,r){let i={x:.44+t,y:-.4-n-(e.isSliding?.08:0),z:-.64,rx:.1,ry:-.18,rz:.12,headTwist:0};if(e.isExecuting&&e.execType){let t=Math.max(0,Math.min(1,e.execProgress??0)),n={x:-.25,y:-.58,z:-.82,rx:-1.15,ry:.55,rz:-.7,headTwist:0},r={x:.24,y:.12,z:-.74,rx:.85,ry:-.15,rz:.2,headTwist:0},a={x:-.12,y:-.72,z:-.86,rx:-1.62,ry:.2,rz:-.25,headTwist:0};return t<.28?G(i,n,t/.28):t<.64?G(n,r,(t-.28)/.36):t<.78?G(r,a,(t-.64)/.14):G(a,i,Math.min(1,(t-.78)/.22))}if(e.meleePhase===`IDLE`)return i;let a=e.attackKind===`heavy`,o=e.swingPattern===`FLIP_UPPERCUT`,s=e.swingPattern===`DIAG_DOWN_L2R`?-1:1,c=a?{x:.26,y:-.02,z:-.72,rx:.72,ry:-.1,rz:.18,headTwist:0}:o?{x:.38,y:-.64-r*.06,z:-.64,rx:-1.15,ry:-.32,rz:-.32,headTwist:0}:{x:(.48+r*.06)*s,y:-.18+r*.05,z:-.64+r*.04,rx:.44+r*.18,ry:-.42*s,rz:.44*s,headTwist:0},l=a?{x:-.06,y:-.7,z:-.82,rx:-1.52,ry:.12,rz:-.22,headTwist:0}:o?{x:-.2,y:.1,z:-.82,rx:.56,ry:.48,rz:.44,headTwist:0}:{x:-.32*s,y:-.58,z:-.78,rx:-1.06,ry:.62*s,rz:-.72*s,headTwist:0},u=Math.max(0,Math.min(1,e.phaseProgress));if(e.meleePhase===`CHARGING`){let e=G(i,c,1-(1-Math.min(1,r*1.4))**3),t=performance.now()*.001;if(r>.65){let n=(r-.65)*.005;e.x+=Math.sin(t*45)*n}return e}if(e.meleePhase===`WINDUP`)return G(i,c,u);if(e.meleePhase===`ACTIVE`)return G(c,l,1-(1-u)**3.4);if(e.meleePhase===`CLEAVE`){let t=e.cleaveDepth??.6,n=Math.min(1,e.impactActiveT+.18+t*.25),r=G(c,l,e.impactActiveT),a=G(c,l,n);return a.z-=t*.12,a.y-=t*.08,u<.42?G(r,a,u/.42):G(a,i,(u-.42)/.58)}if(e.meleePhase===`RECOIL`){let t=G(c,l,e.impactActiveT),n=G(t,c,.32);return u<.35?G(t,n,u/.35):G(n,i,(u-.35)/.65)}return G(l,i,u)}updateLeftHandMagic(e,t,n){let r=e.meleePhase===`WINDUP`||e.meleePhase===`ACTIVE`||e.meleePhase===`CLEAVE`||e.meleePhase===`RECOIL`||e.meleePhase===`RECOVERY`,i=e.isHoldingProp||e.isExecuting||e.weaponId===`warhammer`&&!e.isWeaponThrown&&r,a=e.boltSlotsActive.some(Boolean),o=!!e.isLightningChanneling,s=a||e.snapAnimProgress>0||e.lightningFlash>0||o||e.activeSpell===`chain_lightning`,c=!i&&s,l=+!!c,u=l>this.leftMagicVisibility?16:26;if(this.leftMagicVisibility+=(l-this.leftMagicVisibility)*Math.min(1,u*e.dt),this.leftMagicVisibility<.03)return this.leftHandRig.visible=!1,c;this.leftHandRig.visible=!0;let d=(1-this.leftMagicVisibility)*-.45,f=e.snapAnimProgress>0?Math.sin(e.snapAnimProgress*Math.PI)*.14:0,p=o?(Math.random()-.5)*.022:0,m=o?(Math.random()-.5)*.022:0,h=o?-.1:0;this.leftHandRig.position.set(-.54-t*.8+p,-.37-n+d+f+m+(o?.05:0),-.66-f*.55+h),this.leftHandRig.rotation.set(.14+f*2.1+(o?.2:0),.2,-.16+f*1.3);let g=performance.now()*.004,_=e.geminiStarTier??0;for(let t=0;t<Fl.length;t++){let n=Fl[t],r=this.boltSlotGroups[t],i=this.boltSlotGeminiGroups[t],a=!!e.boltSlotsActive[t],o=+!!a,s=a?14:26;if(this.boltSlotScales[t]+=(o-this.boltSlotScales[t])*Math.min(1,s*e.dt),this.boltSlotScales[t]<.03){r.visible=!1,i.visible=!1;continue}let c=n.shape===`gemini_star`||_>=2||_===1&&t%2==0,l=c?i:r,u=c?r:i;u.visible=!1,l.visible=!0;let d=c&&_>0?1.18:1;l.scale.setScalar(this.boltSlotScales[t]*d);let f=Math.sin(g*1.15+n.bobPhase)*.022,p=Math.cos(g*.85+n.bobPhase)*.014,m=.65+.35*this.boltSlotScales[t];l.position.set(n.offsetX*m+p,n.offsetY*m+f,n.offsetZ),l.rotation.set(Math.sin(g+n.bobPhase)*.18,Math.cos(g*.7+n.bobPhase)*.2,g*(t%2==0?2.1:-2.1)+n.bobPhase)}let v=e.activeSpell===`snap_bolts`&&(a||e.snapAnimProgress>0)&&(!!e.boltVenomActive||!!e.boltFrostActive||_>0);this.palmAuraRing.visible=v,v&&(_>=2?this.palmAuraMat.color.setHex(0xc084fc):e.boltVenomActive&&e.boltFrostActive?this.palmAuraMat.color.setHex(3003583):e.boltVenomActive?this.palmAuraMat.color.setHex(4906624):this.palmAuraMat.color.setHex(8246268),this.palmAuraRing.rotation.z=g*2.5,this.palmAuraRing.rotation.x=Math.sin(g)*.4);let y=e.activeSpell===`chain_lightning`||e.lightningFlash>.01||o;if(this.lightningCore.visible=y,this.armLightningGroup.visible=y,y){let t=e.voltVisualTier??0,n=o?1.55:.88+e.lightningFlash*.85,r=t>=2?0xd8b4fe:t===1?0xfef08a:8246268;this.lightningCoreMat.color.setHex(r),this.lightningCore.scale.setScalar(n+Math.sin(g*6)*.12),this.lightningCore.rotation.x+=e.dt*(o?18:8),this.lightningCore.rotation.y+=e.dt*(o?22:10),this.arcJitterAccum+=e.dt;let i=o||t===2?4:t===1?3:2;if(this.arcJitterAccum>=.032){this.arcJitterAccum=0;for(let e=0;e<this.armLightningLines.length;e++){let n=this.armLightningLines[e];if(n.visible=e<i,!n.visible)continue;let r=n.material;t>=2?r.color.setHex(e%2==0?0xe879f9:0xfef08a):t===1?r.color.setHex(e%2==0?3718648:0xfde047):r.color.setHex(e===0?8246268:0xe0f2fe);let a=n.geometry.getAttribute(`position`),s=g*3.8+Math.PI*.5*e,c=o?.052:.026+t*.008;for(let e=0;e<14;e++){let t=e/13,n=-.1+t*.13,r=-.17+t*.27,i=.72-t*.84,l=s+t*Math.PI*3.4,u=(.125-t*.03)*(o?1.24:1),d=n+Math.cos(l)*u+(Math.random()-.5)*c,f=r+Math.sin(l)*u+(Math.random()-.5)*c,p=i+(Math.random()-.5)*c;a.setXYZ(e,d,f,p)}a.needsUpdate=!0}}for(let e=0;e<this.armLightningRings.length;e++){let n=this.armLightningRings[e];if(n.visible=t>=1||o,n.visible){n.rotation.z=g*(e===0?5.5:-6.5);let r=(o?1.28:1)+Math.sin(g*8+e)*.08;n.scale.setScalar(r),n.material.color.setHex(t>=2?e===0?0xc084fc:0xfef08a:e===0?3718648:0xfde047)}}}return c}createGauntletFist(e){let t=new R,n=new U({color:2501944}),r=new U({color:6056832}),i=new U({color:2963272}),a=new U({color:0xc99c3e}),o=e?1:-1,s=new B(new V(.115,.185,.145),n);s.position.set(o*.068,0,.032);let c=new B(new V(.042,.165,.142),i);c.position.set(o*.125,.005,.035);let l=new B(new V(.022,.135,.092),a);l.position.set(o*.142,.005,.035);let u=[.064,.022,-.022,-.064];for(let e=0;e<4;e++){let a=u[e],s=new B(new V(.142,.036,.056),r);s.position.set(o*.005,a,-.062);let c=new B(new V(.046,.035,.105),n);c.position.set(-o*.056,a,-.02);let l=new B(new V(.032,.032,.042),i);l.position.set(o*.072,a,-.052),t.add(s,c,l)}let d=new B(new V(.072,.066,.088),n);d.position.set(o*.045,.082,-.01);let f=new B(new V(.115,.052,.054),r);f.position.set(-o*.01,.095,-.052),f.rotation.z=o*.18;let p=new Yn;return p.position.set(o*.072,-.02,.088),t.add(s,c,l,d,f,p),{hand:t,wristSocket:p}}createFloatingBoltMesh(e,t){let n=new R,r=new z({color:t}),i=new z({color:0xe0f2fe});switch(e){case`needle`:{let e=new B(new qi(.018,.13,4),r);e.rotation.x=-Math.PI*.5,e.position.z=-.05;let t=new B(new qi(.014,.07,4),i);t.rotation.x=Math.PI*.5,t.position.z=.04,n.add(e,t);break}case`prism`:{let e=new B(new Zi(.036,0),r);e.scale.set(.65,.65,1.85);let t=new B(new Zi(.046,0),new z({color:0xe0f2fe,wireframe:!0}));n.add(e,t);break}case`ring_dart`:{let e=new B(new qi(.02,.12,5),i);e.rotation.x=-Math.PI*.5;let t=new B(new ta(.042,.008,5,10),r);t.rotation.y=.35,n.add(e,t);break}case`spear`:{let e=new B(new H(.008,.018,.15,5),r);e.rotation.x=Math.PI*.5;let t=new B(new V(.068,.01,.035),i);t.position.z=.02,n.add(e,t);break}case`star_lance`:{let e=new B(new Zi(.032,0),i),t=new B(new V(.095,.012,.016),r),a=new B(new V(.012,.095,.016),r);n.add(e,t,a);break}case`gemini_star`:{let e=new z({color:8490232}),t=new z({color:0xfef08a}),r=new B(new Zi(.028,0),t),i=new qi(.016,.072,4),a=[[0,.042,0,0,0],[0,-.042,0,Math.PI,0],[.042,0,0,0,-Math.PI*.5],[-.042,0,0,0,Math.PI*.5]];for(let[t,r,o,s,c]of a){let a=new B(i,e);a.position.set(t,r,o),a.rotation.set(s,0,c),n.add(a)}let o=new B(new ta(.046,.0045,5,12),new z({color:3718648}));o.rotation.x=.65,o.rotation.y=.45,n.add(r,o);break}}return n}createWarhammerMesh(){let e=new R,t=new R,n=new U({color:3809812}),r=new U({color:1774866}),i=new U({color:9741240}),a=new U({color:2963272}),o=new U({color:0xd4a437}),s=new U({color:0xeab308}),c=new B(new H(.035,.041,2.04,8),n);c.position.set(0,.2,0),t.add(c);let l=new B(new H(.045,.045,.3,8),r);l.position.set(0,-.34,0);let u=new B(new H(.043,.043,.3,8),r);u.position.set(0,.34,0),t.add(l,u);let d=(e,n,r,i)=>{let a=new B(new H(n,n*1.04,.072,8),o);a.position.set(0,e,0),t.add(a);let c=new B(new ta(n*1.03,.012,5,10),s);c.rotation.x=Math.PI*.5,c.position.set(0,e+.036,0);let l=c.clone();l.position.set(0,e-.036,0),t.add(c,l);let u=new qi(.019,r,4);for(let a=0;a<i;a++){let s=a/i*Math.PI*2+Math.PI*.25,c=new B(u,o);c.position.set(Math.cos(s)*(n+r*.38),e,Math.sin(s)*(n+r*.38)),c.rotation.z=-Math.PI*.5,c.rotation.y=-s,t.add(c)}};d(-.14,.048,.068,4),d(.08,.05,.088,4),d(.62,.052,.098,6),d(.88,.056,.11,4);let f=new Zi(.028,0);for(let e of[-.03,.18,.52,.75])for(let n=0;n<4;n++){let r=n*Math.PI/2,i=new B(f,s);i.scale.set(.55,1.35,.55),i.position.set(Math.cos(r)*.043,e,Math.sin(r)*.043),t.add(i)}let p=new B(new H(.064,.044,.14,6),o);p.position.set(0,-.78,0);let m=new B(new qi(.038,.18,4),s);m.rotation.x=Math.PI,m.position.set(0,-.92,0),t.add(p,m),d(-.78,.058,.078,4);let h=new B(new V(.125,.38,.125),a);h.position.set(0,1.08,0);let g=new B(new V(.24,.26,.38),i);g.position.set(0,1.18,-.17);let _=new B(new V(.29,.3,.072),o);_.position.set(0,1.18,-.37);let v=new B(new V(.31,.082,.19),o);v.position.set(0,1.18,-.22);let y=new B(new V(.082,.3,.2),s);y.position.set(0,1.18,-.2),t.add(h,g,_,v,y);let b=new B(new qi(.082,.38,4),i);b.rotation.x=Math.PI*.56,b.position.set(0,1.16,.24);let x=new B(new qi(.06,.34,4),o);x.position.set(0,1.48,0),t.add(b,x);let S=this.createGauntletFist(!0);S.hand.position.set(.01,.28,.01);let C=this.createGauntletFist(!1);return C.hand.position.set(-.01,-.34,.01),e.add(t,S.hand,C.hand),{root:e,weaponBody:t,leftGripHand:C.hand,rightWrist:S.wristSocket,leftWrist:C.wristSocket,chargeMat:o}}createAxeMesh(){let e=new R,t=new U({color:6503456}),n=new U({color:0x9aa6b5}),r=new U({color:0xdbeafe}),i=new B(new H(.024,.028,.72,7),t);i.position.set(0,.16,0),e.add(i);let a=this.createGauntletFist(!0);a.hand.scale.setScalar(.86),a.hand.position.set(.01,-.02,.01),e.add(a.hand);let o=new B(new V(.065,.15,.15),n);o.position.set(0,.44,-.04);let s=new B(new V(.028,.28,.2),n);s.position.set(0,.43,-.18);let c=new B(new V(.018,.29,.05),r);return c.position.set(0,.43,-.29),e.add(o,s,c),{group:e,rightWrist:a.wristSocket,chargeMat:r}}updateFieldCardCastPose(e,t){let n=Math.max(0,Math.min(1,t)),r=performance.now()*.012;if(this.cardCastRig.visible=!0,this.cardCastRig.position.set(0,-.26,-.68),this.castEmbraceShells.visible=e===`embrace_barrage`,this.castBlackHoleOrb.visible=e===`singularity_orb`,this.castEnergyCore.visible=e===`orbital_rail_lance`||e===`zero_g_rupture`,e===`embrace_barrage`){let e=Math.min(1,n/.55),t=n>.55?(n-.55)/.45:0,r=.52-e*.22+t*.28,i=-t*.32;this.castLeftHand.position.set(-r,-.05+e*.08,i),this.castLeftHand.rotation.set(.18,.55*e-.4*t,-.25),this.castRightHand.position.set(r,-.05+e*.08,i),this.castRightHand.rotation.set(.18,-.55*e+.4*t,.25),this.castEmbraceShells.position.set(0,.06,-.14-t*.85),this.castEmbraceShells.scale.setScalar(.35+e*.75),this.castEmbraceShells.visible=n<.78}else if(e===`singularity_orb`){let e=Math.min(1,n/.65),t=n>.65?(n-.65)/.35:0,i=Math.sin(n*38)*.045*(1-t);this.castLeftHand.position.set(-.2+i,.02+i*.6,-.06-t*.32),this.castLeftHand.rotation.set(.1,.72,-.35),this.castRightHand.position.set(.2-i,.02-i*.6,-.06-t*.32),this.castRightHand.rotation.set(.1,-.72,.35),this.castBlackHoleOrb.position.set(0,.05,-.18-t*.95),this.castBlackHoleOrb.scale.setScalar(.3+e*.95),this.castBlackHoleOrb.rotation.y=r*4.5,this.castBlackHoleOrb.rotation.z=r*3.2,this.castBlackHoleOrb.visible=n<.82}else{let t=Math.min(1,n/.55),i=n>.55?(n-.55)/.45:0;this.castEnergyCoreMat.color.setHex(e===`orbital_rail_lance`?3718648:3003583),this.castLeftHand.position.set(-.26,.04+(e===`zero_g_rupture`?i*.24:0),-.08-i*.25),this.castLeftHand.rotation.set(.15+i*.4,.5,-.2),this.castRightHand.position.set(.26,.04+(e===`zero_g_rupture`?i*.24:0),-.08-i*.25),this.castRightHand.rotation.set(.15+i*.4,-.5,.2),this.castEnergyCore.position.set(0,.08,-.22-i*.4),this.castEnergyCore.scale.setScalar(.35+t*1.15),this.castEnergyCore.rotation.x=r*5,this.castEnergyCore.rotation.y=r*6}}createReaperScytheMesh(){let e=new R,t=new U({color:1774616}),n=new U({color:4138024}),r=new U({color:8330525,emissive:3868680}),i=new z({color:0xff3b3b}),a=new z({color:0xfef08a}),o=new B(new H(.03,.036,1.82,8),t);o.position.set(0,.34,0);let s=new B(new H(.068,.052,.22,7),n);s.position.set(0,1.18,-.02);let c=new B(new Zi(.052,0),a);c.position.set(0,1.18,-.09);let l=new R;l.position.set(0,1.18,-.04);let u=new B(new V(.03,.14,.36),r);u.position.set(0,.02,-.18),u.rotation.x=.08;let d=new B(new V(.014,.03,.36),i);d.position.set(0,-.055,-.18),d.rotation.x=.08;let f=new B(new V(.026,.11,.34),r);f.position.set(0,-.03,-.49),f.rotation.x=-.32;let p=new B(new V(.012,.026,.34),i);p.position.set(0,-.09,-.47),p.rotation.x=-.32;let m=new B(new qi(.058,.34,4),i);m.scale.set(.28,1,1),m.rotation.x=-Math.PI*.72,m.position.set(0,-.18,-.74),l.add(u,d,f,p,m);let h=this.createGauntletFist(!0);h.hand.position.set(.01,.28,.01);let g=this.createGauntletFist(!1);return g.hand.position.set(-.01,-.34,.01),e.add(o,s,c,l,h.hand,g.hand),{root:e,leftHand:g.hand,rightWrist:h.wristSocket,leftWrist:g.wristSocket}}createLeftHandMesh(){let e=new R,t=new U({color:1646376}),n=new U({color:2963272}),r=new U({color:5661816}),i=new U({color:2501944}),a=new U({color:0xc99c3e}),o=new z({color:3718648}),s=new B(new V(.138,.112,.165),i);s.position.set(0,.01,-.045);let c=new B(new V(.11,.025,.12),n);c.position.set(0,.064,-.04);let l=new B(new Zi(.028,0),o);l.position.set(0,.075,-.04);let u=new B(new V(.055,.055,.105),i);u.position.set(.08,.025,-.05);let d=new B(new H(.084,.096,.12,10),n);d.rotation.x=Math.PI*.5,d.position.set(-.015,-.015,.085);let f=new B(new ta(.092,.01,5,14),o);f.position.set(-.015,-.015,.105);let p=new B(new ta(.098,.011,5,12),a);p.position.set(-.015,-.015,.14);let m=new B(new H(.092,.116,.44,10),t);m.rotation.x=Math.PI*.5+.16,m.rotation.z=.13,m.position.set(-.055,-.075,.34);let h=new B(new V(.134,.155,.38),n);h.rotation.x=.16,h.rotation.y=-.12,h.position.set(-.095,-.055,.36);let g=new B(new V(.024,.165,.36),a);g.rotation.x=.16,g.rotation.y=-.12,g.position.set(-.16,-.05,.36);let _=new B(new V(.018,.024,.34),o);_.rotation.x=.16,_.rotation.y=-.12,_.position.set(-.165,-.02,.36);let v=new B(new H(.118,.118,.042,10),a);v.rotation.x=Math.PI*.5+.17,v.position.set(-.08,-.11,.5);let y=new B(new Yi(.124,0),r);y.position.set(-.115,-.15,.64);let b=new B(new H(.12,.14,.62,10),t);b.rotation.x=Math.PI*.5+.22,b.rotation.z=.18,b.position.set(-.17,-.22,.94);let x=new B(new ea(.21,10,8,0,Math.PI*2,0,Math.PI*.68),n);x.rotation.x=.4,x.rotation.z=.5,x.position.set(-.24,-.26,1.24);let S=new B(new ta(.2,.018,5,14,Math.PI*1.1),a);return S.rotation.y=Math.PI*.5,S.position.set(-.24,-.26,1.22),e.add(s,c,l,u,d,f,p,m,h,g,_,v,y,b,x,S),e}},Hl=class{scene;enemyNodes=new Map;propMeshes=new Map;fieldCardMeshes=new Map;specialFxGroup=new R;boltVisualMap=new Map;boltTrailGroup=new R;fxGroup=new R;ringGroup=new R;slashGroup=new R;sparkGroup=new R;debrisGroup=new R;decalGroup=new R;particleGroup=new R;debrisPieces=[];floorDecals=[];hitParticles=[];maxDebrisPieces=220;maxFloorDecals=54;thrownHammerGroup;thrownHalo;thrownHaloMat;constructor(e){this.scene=e,e.add(this.boltTrailGroup,this.fxGroup,this.ringGroup,this.slashGroup,this.sparkGroup,this.decalGroup,this.debrisGroup,this.particleGroup,this.specialFxGroup),this.thrownHammerGroup=this.createWorldWarhammer(),this.thrownHaloMat=new z({color:3718648,transparent:!0,opacity:.65,side:2}),this.thrownHalo=new B(new $i(.78,.96,16),this.thrownHaloMat),this.thrownHalo.rotation.x=-Math.PI/2,this.thrownHammerGroup.add(this.thrownHalo),this.thrownHammerGroup.visible=!1,e.add(this.thrownHammerGroup)}spawnHitBurst(e,t,n,r,i,a=!1){let o=a?14:7,s=a?[0xdc2626,0x991b1b,0xfbbf24,4906624]:[0xb91c1c,0x9aa89b,6038312];for(let c=0;c<o;c++){let o=a?.07+Math.random()*.08:.05+Math.random()*.05,l=new z({color:s[c%s.length]}),u=new B(new V(o,o,o),l);u.position.set(e+(Math.random()-.5)*.28,t+(Math.random()-.5)*.3,n+(Math.random()-.5)*.28),this.particleGroup.add(u);let d=(a?5.5:3.6)+Math.random()*4.5;this.hitParticles.push({mesh:u,vx:r*d+(Math.random()-.5)*5.2,vy:1.8+Math.random()*(a?5.2:3.2),vz:i*d+(Math.random()-.5)*5.2,age:0,maxAge:.32+Math.random()*.22,stainFloor:a&&c%5==0})}}spawnBioMechHitBurst(e,t,n,r,i,a,o=!1){let s=a===`LEGS`?14:a===`HEAD`?16:o?14:9,c=a===`ARMS`?9:a===`TORSO`?6:3,l=[0x991b1b,0xdc2626,6035485,8330525];for(let c=0;c<s;c++){let s=(o?.075:.055)+Math.random()*.065,u=new z({color:l[c%l.length]}),d=new B(new V(s,s,s),u);d.position.set(e+(Math.random()-.5)*.24,t+(Math.random()-.5)*.24,n+(Math.random()-.5)*.24),this.particleGroup.add(d);let f=(o?5.2:3.5)+Math.random()*4.2;this.hitParticles.push({mesh:d,vx:r*f+(Math.random()-.5)*4.8,vy:(a===`LEGS`?1.2:2.2)+Math.random()*4.4,vz:i*f+(Math.random()-.5)*4.8,age:0,maxAge:.36+Math.random()*.26,stainFloor:c%4==0})}let u=[0xfef08a,0xf97316,0xe2e8f0];for(let a=0;a<c;a++){let o=.032+Math.random()*.032,s=new z({color:u[a%u.length]}),c=new B(new Zi(o,0),s);c.position.set(e,t,n),this.particleGroup.add(c);let l=6.5+Math.random()*6;this.hitParticles.push({mesh:c,vx:-r*l*.45+(Math.random()-.5)*7.5,vy:2.5+Math.random()*5.2,vz:-i*l*.45+(Math.random()-.5)*7.5,age:0,maxAge:.18+Math.random()*.14,stainFloor:!1})}}spawnElementalBurst(e,t,n,r,i=14){let a={poison:[2278750,4906624,8702998,1409085],frost:[8246268,3718648,0xe0f2fe,8490232],gemini:[8490232,0xc084fc,3718648,0xfef08a],volt_overload:[0xfef08a,0xe879f9,3718648,0xffffff]}[r];for(let o=0;o<i;o++){let i=r===`gemini`||r===`volt_overload`?.08+Math.random()*.08:.06+Math.random()*.07,s=new z({color:a[o%a.length]}),c=new B(r===`frost`||r===`gemini`?new Zi(i*.72,0):new V(i,i,i),s);c.position.set(e+(Math.random()-.5)*.45,t+(Math.random()-.5)*.45,n+(Math.random()-.5)*.45),this.particleGroup.add(c);let l=Math.random()*Math.PI*2,u=(r===`poison`?1.8:4.2)+Math.random()*4.5,d=r===`poison`?4.2+Math.random()*3.2:1.5+Math.random()*4.8;this.hitParticles.push({mesh:c,vx:Math.cos(l)*u,vy:d,vz:Math.sin(l)*u,age:0,maxAge:r===`poison`?.52+Math.random()*.25:.34+Math.random()*.24,stainFloor:!1})}}spawnShieldShatter(e,t,n,r,i){for(let[a,o,s,c]of[[.36,.44,.08,3718648],[.34,.38,.08,8246268],[.44,.14,.1,0xd97706],[.32,.24,.09,1976635]])this.addPersistentPiece(e+(Math.random()-.5)*.3,t+(Math.random()-.5)*.3,n+(Math.random()-.5)*.3,a,o,s,c,r*(4.8+Math.random()*4)+(Math.random()-.5)*5,3.2+Math.random()*3.8,i*(4.8+Math.random()*4)+(Math.random()-.5)*5);this.spawnHitBurst(e,t,n,r,i,!0)}spawnBloodFountain(e,t,n,r,i,a,o=36,s=6,c=1){let l=[0x991b1b,0xdc2626,8330525,0xef4444,6032653];for(let u=0;u<o;u++){let o=u%4==0?.08+Math.random()*.09:.045+Math.random()*.055,d=new z({color:l[u%l.length]}),f=new B(new V(o,o,o),d);f.position.set(e+(Math.random()-.5)*.3,t+(Math.random()-.5)*.28,n+(Math.random()-.5)*.3),this.particleGroup.add(f);let p=(4.2+Math.random()*6.5)*c;this.hitParticles.push({mesh:f,vx:r*p+(Math.random()-.5)*s,vy:i*p+1.8+Math.random()*5.6*c,vz:a*p+(Math.random()-.5)*s,age:0,maxAge:.42+Math.random()*.35,stainFloor:u%8==0})}}spawnWallBloodDecal(e,t,n,r,i,a=1.25){for(;this.floorDecals.length>=this.maxFloorDecals;){let e=this.floorDecals.shift();this.disposeObject3D(e),this.decalGroup.remove(e)}let o=new R,s=new z({color:7016210,transparent:!0,opacity:.86,side:2,depthWrite:!1}),c=new z({color:0xb91c1c,transparent:!0,opacity:.82,side:2,depthWrite:!1}),l=new B(new Ki(.54*a,10),s);o.add(l);for(let e=0;e<6;e++){let t=e/6*Math.PI*2+Math.random()*.4,n=(.35+Math.random()*.45)*a,r=new B(new Ki((.12+Math.random()*.14)*a,7),e%2==0?c:s);r.position.set(Math.cos(t)*n,Math.sin(t)*n,.004),o.add(r)}for(let e=0;e<3;e++){let t=(.45+Math.random()*.55)*a,n=new B(new Qi(.08*a,t),s);n.position.set((e-1)*.24*a,-t*.5-.12,.006),o.add(n)}o.position.set(e+r*.04,Math.max(.55,t),n+i*.04),o.lookAt(e+r*2,Math.max(.55,t),n+i*2),this.decalGroup.add(o),this.floorDecals.push(o)}spawnSeveredPart(e,t,n,r,i,a,o,s=!1){let c=new U({color:s?7306354:0x9aa89b}),l=new U({color:6038312}),u=new U({color:0x991b1b}),d=new z({color:4906624}),f=new R,p=.2;if(e===`head`){let e=new B(new Yi(.18,0),c),t=new B(new V(.2,.05,.06),d);t.position.set(0,.02,-.15);let n=new B(new H(.09,.09,.08,7),u);n.position.y=-.17,f.add(e,t,n),p=.16}else if(e===`leg`){let e=new B(new H(.085,.07,.42,7),c),t=new B(new ea(.075,7,6),l);t.position.y=-.22;let n=new B(new H(.068,.055,.42,7),c);n.position.y=-.44;let r=new B(new H(.085,.085,.07,7),u);r.position.y=.22,f.add(e,t,n,r),p=.15}else{let e=new B(new V(.54,.42,.3),c),t=new B(new V(.42,.2,.25),l);t.position.y=-.32;let n=new B(new Yi(.18,0),c);n.position.y=.42;let r=new B(new H(.08,.08,.38,7),d);r.position.set(0,.06,.21);let i=new B(new H(.06,.05,.62,6),c);i.position.set(-.36,.02,0),i.rotation.z=-.58;let a=i.clone();a.position.x=.36,a.rotation.z=.58;let o=new B(new H(.078,.06,.72,6),c);o.position.set(-.15,-.74,.08),o.rotation.x=-.35;let s=o.clone();s.position.x=.15,s.rotation.x=.25;let m=new B(new V(.46,.16,.28),u);m.position.y=-.42,f.add(e,t,n,r,i,a,o,s,m),p=.24}for(;this.debrisPieces.length>=this.maxDebrisPieces;){let e=this.debrisPieces.shift();this.disposeObject3D(e.mesh),this.debrisGroup.remove(e.mesh)}f.position.set(t,n,r),this.debrisGroup.add(f),this.debrisPieces.push({mesh:f,halfH:p,vx:i,vy:a,vz:o,rx:(Math.random()-.5)*18,ry:(Math.random()-.5)*18,rz:(Math.random()-.5)*18,settled:!1,bleedTimer:e===`body`?1.4:.95,splatOnWall:e===`body`||e===`head`})}disposeObject3D(e){e.traverse(e=>{e instanceof B&&(e.geometry.dispose(),Array.isArray(e.material)?e.material.forEach(e=>e.dispose()):e.material.dispose())})}spawnExecutionCorpse(e,t,n,r){let i=e.archetype===`elite`,a=i?1.38:1,o=i?5388606:e.hasShield?7767418:0x9aa89b,s=i?8330525:6038312,c=i?2633016:1975600,l=new U({color:o}),u=new U({color:s}),d=new U({color:c}),f=new U({color:9113876}),p=new z({color:2278750});if(this.spawnFloorDecal(e.x,e.z,7016210,i?2.1:1.55),t===`HEAD`||t===`WALL`||t===`TABLE`)for(let n=0;n<6;n++)this.addPersistentPiece(e.x+(Math.random()-.5)*.25,t===`WALL`?1.45:.45,e.z+(Math.random()-.5)*.25,.09+Math.random()*.06,.07+Math.random()*.05,.09+Math.random()*.06,n%2==0?0x991b1b:o,(Math.random()-.5)*6.5,2.2+Math.random()*3.8,(Math.random()-.5)*6.5);let m=new R;m.scale.setScalar(a);let h=new B(new V(.54,.3,.46),l);h.position.set(0,.16,-.22);let g=new B(new V(.56,.32,.12),d);g.position.set(0,.16,-.2);let _=new B(new V(.32,.24,.26),u);_.position.set(0,.14,.1);let v=new B(new V(.42,.24,.22),d);v.position.set(0,.14,.32);let y=new B(new H(.08,.08,.36,7),p);y.rotation.x=Math.PI*.5,y.position.set(0,.34,-.18),m.add(h,g,_,v,y);let b=new B(new H(.065,.052,.68,7),l);b.rotation.x=Math.PI*.5,b.rotation.z=.45,b.position.set(-.4,.1,-.45);let x=new B(new H(.065,.052,.68,7),l);if(x.rotation.x=Math.PI*.5,x.rotation.z=-.38,x.position.set(.38,.1,-.42),m.add(b,x),i){let e=new B(new H(.055,.045,.52,6),u);e.rotation.x=Math.PI*.5,e.rotation.z=.78,e.position.set(-.44,.09,-.05);let t=e.clone();t.position.x=.44,t.rotation.z=-.78,m.add(e,t)}if(t===`FRONT`){let e=new B(new Yi(.18,0),l);e.scale.set(1.22,.45,.92),e.position.set(0,.18,-.44);let t=new B(new H(.16,.18,.09,8),f);t.rotation.x=Math.PI*.5,t.position.set(0,.16,-.43),m.add(e,t)}else{let e=new B(new H(.12,.14,.14,8),f);e.rotation.x=Math.PI*.5,e.position.set(0,.16,-.48),m.add(e)}if(t===`FRONT`)for(let e of[-.14,.14]){let t=new B(new H(.085,.09,.14,7),f);t.rotation.x=Math.PI*.5,t.position.set(e,.12,.46),m.add(t)}else for(let e of[-.16,.16]){let t=new B(new H(.08,.06,.84,7),l);t.rotation.x=Math.PI*.5,t.rotation.z=e*.6,t.position.set(e*1.15,.1,.82),m.add(t)}for(;this.debrisPieces.length>=this.maxDebrisPieces;){let e=this.debrisPieces.shift();this.disposeObject3D(e.mesh),this.debrisGroup.remove(e.mesh)}m.position.set(e.x,.36,e.z),m.rotation.y=e.facingYaw,this.debrisGroup.add(m),this.debrisPieces.push({mesh:m,halfH:.02,vx:n*(t===`WALL`?.35:1.1),vy:-1.6,vz:r*(t===`WALL`?.35:1.1),rx:0,ry:0,rz:0,settled:!1,bleedTimer:.55,splatOnWall:!1})}spawnDeathShatter(e,t,n,r=`NORMAL`){let i=e.archetype===`roller`,a=e.archetype===`elite`,o=i?2503224:a?4863032:e.hasShield?7306354:0x9aa89b,s=i?8702998:a?2278750:6038312,c=r!==`NORMAL`;this.spawnFloorDecal(e.x,e.z,i?1715717:7016210,(c?1.75:1.05)*(a?1.4:1)),(c||a)&&!i?this.spawnBloodFountain(e.x,e.y+(a?1.6:1.2),e.z,t,.5,n,a?58:42,7.5,a?1.3:1.15):this.spawnHitBurst(e.x,e.y+1.15,e.z,t,n,!0);let l=i?[[.32,.32,.32,.5,s],[.24,.24,.24,.45,o],[.28,.14,.28,.4,o],[.22,.22,.22,.55,o],[.2,.2,.2,.35,s]]:a?[[.38,.36,.38,2.4,o],[.72,.58,.42,1.85,o],[.52,.3,.34,1.3,6035999],[.2,.78,.2,1.9,o],[.2,.78,.2,1.9,o],[.16,.62,.16,1.5,8330525],[.16,.62,.16,1.5,8330525],[.22,.8,.22,.7,o],[.22,.8,.22,.7,o],[.18,.45,.18,2.2,s],[.18,.45,.18,2.2,s],[.14,.95,.16,1.5,4674921]]:[[.28,.3,.28,1.8,o],[.48,.4,.28,1.35,o],[.38,.22,.24,.95,s],[.14,.55,.14,1.35,o],[.14,.55,.14,1.35,o],[.16,.62,.16,.55,o],[.16,.62,.16,.55,o],[.16,.38,.16,1.45,2278750],[.12,.65,.12,1.2,4674921]],u=r===`WALL`||r===`AOE`?1.5:r===`TABLE`||r===`FRONT`?1.32:1;for(let i=0;i<l.length;i++){let[a,o,s,c,d]=l[i],f=(Math.random()-.5)*6.5,p=(Math.random()-.5)*6.5,m=(3.4+Math.random()*4.5)*u,h=t*(4.2+Math.random()*4.8)*u+f,g=n*(4.2+Math.random()*4.8)*u+p;r===`LEG`&&i>=5?(m=6,h*=1.4,g*=1.4):r===`WALL`&&(h=-t*(3.5+Math.random()*4.5)+f*1.35,g=-n*(3.5+Math.random()*4.5)+p*1.35),this.addPersistentPiece(e.x+(Math.random()-.5)*.45,e.y+c,e.z+(Math.random()-.5)*.45,a,o,s,d,h,m,g)}}addPersistentPiece(e,t,n,r,i,a,o,s,c,l){for(;this.debrisPieces.length>=this.maxDebrisPieces;){let e=this.debrisPieces.shift();this.disposeObject3D(e.mesh),this.debrisGroup.remove(e.mesh)}let u=new U({color:o}),d=new B(new V(r,i,a),u);d.position.set(e,t,n),d.rotation.set(Math.random()*3,Math.random()*3,Math.random()*3),this.debrisGroup.add(d),this.debrisPieces.push({mesh:d,halfH:Math.min(r,i,a)*.5+.02,vx:s,vy:c,vz:l,rx:(Math.random()-.5)*14,ry:(Math.random()-.5)*14,rz:(Math.random()-.5)*14,settled:!1,bleedTimer:0,splatOnWall:!1})}spawnFloorDecal(e,t,n,r){for(;this.floorDecals.length>=this.maxFloorDecals;){let e=this.floorDecals.shift();this.disposeObject3D(e),this.decalGroup.remove(e)}let i=new R,a=new z({color:n,transparent:!0,opacity:.72,depthWrite:!1}),o=new B(new Ki(.62*r,10),a);o.rotation.x=-Math.PI/2,i.add(o);for(let e=0;e<3;e++){let e=Math.random()*Math.PI*2,t=(.45+Math.random()*.55)*r,n=new B(new Ki((.16+Math.random()*.16)*r,7),a);n.rotation.x=-Math.PI/2,n.position.set(Math.cos(e)*t,0,Math.sin(e)*t),i.add(n)}i.position.set(e,.024,t),this.decalGroup.add(i),this.floorDecals.push(i)}updateDebris(e,t){for(let n of this.debrisPieces){if(n.settled)continue;n.vy-=21.5*e;let r=n.mesh.position.x+n.vx*e,i=n.mesh.position.y+n.vy*e,a=n.mesh.position.z+n.vz*e;if(t&&n.splatOnWall&&Math.hypot(n.vx,n.vz)>4.5){let e=t.findWallNormal(r,a,Math.max(0,i),.55);e&&(this.spawnWallBloodDecal(r,Math.max(.8,i),a,e.nx,e.nz,1.35),this.spawnBloodFountain(r,i,a,e.nx,.3,e.nz,24,5.5,.9),n.vx=e.nx*3.5+(Math.random()-.5)*2.5,n.vz=e.nz*3.5+(Math.random()-.5)*2.5,n.vy=Math.max(1.2,n.vy*.4),n.splatOnWall=!1)}n.mesh.position.set(r,i,a),n.bleedTimer>0&&(n.bleedTimer-=e,Math.random()<.45&&this.spawnBloodFountain(n.mesh.position.x,n.mesh.position.y,n.mesh.position.z,0,.2,0,2,2.2,.35)),n.mesh.position.y<=n.halfH&&(n.mesh.position.y=n.halfH,Math.abs(n.vy)>1.2?(n.bleedTimer>0&&this.spawnFloorDecal(n.mesh.position.x,n.mesh.position.z,7016210,.55),n.vy=-n.vy*.34):n.vy=0,n.vx*=.72,n.vz*=.72,n.rx*=.65,n.ry*=.65,n.rz*=.65,n.vy===0&&Math.hypot(n.vx,n.vz)<.12&&(n.vx=0,n.vz=0,n.rx=0,n.ry=0,n.rz=0,n.settled=!0)),n.mesh.rotation.x+=n.rx*e,n.mesh.rotation.y+=n.ry*e,n.mesh.rotation.z+=n.rz*e}for(let t=this.hitParticles.length-1;t>=0;t--){let n=this.hitParticles[t];if(n.age+=e,n.age>=n.maxAge){n.mesh.geometry.dispose(),n.mesh.material.dispose(),this.particleGroup.remove(n.mesh),this.hitParticles.splice(t,1);continue}n.vy-=20.5*e,n.mesh.position.x+=n.vx*e;let r=n.mesh.position.y+n.vy*e;r<=.04?(n.stainFloor&&(n.stainFloor=!1,this.spawnFloorDecal(n.mesh.position.x,n.mesh.position.z,8330525,.32)),n.mesh.position.y=.04,n.vx*=.3,n.vz*=.3,n.vy=0):n.mesh.position.y=r,n.mesh.position.z+=n.vz*e,n.mesh.scale.setScalar(Math.max(.08,1-n.age/n.maxAge*.85))}}clearDebris(){for(let e of this.debrisPieces)this.disposeObject3D(e.mesh),this.debrisGroup.remove(e.mesh);this.debrisPieces.length=0;for(let e of this.floorDecals)this.disposeObject3D(e),this.decalGroup.remove(e);this.floorDecals.length=0;for(let e of this.hitParticles)e.mesh.geometry.dispose(),e.mesh.material.dispose(),this.particleGroup.remove(e.mesh);this.hitParticles.length=0}syncEnemies(e,t,n){let r=performance.now()*.012,i=new Set;for(let a of e){i.add(a.id);let e=this.enemyNodes.get(a.id);e||(e=a.archetype===`roller`?this.createRollerNode():a.archetype===`elite`?this.createEliteMutantNode():this.createSpecimenNode(a.chassis,a.toolType),this.enemyNodes.set(a.id,e),this.scene.add(e.group)),a.isAlive?(e.group.visible=!0,e.group.position.set(a.x,a.y,a.z),e.group.rotation.y=a.facingYaw,e.kind===`grunt`?this.updateSpecimenPose(e,a,r,t,n):e.kind===`elite`?this.updateElitePose(e,a,r,t,n):this.updateRollerPose(e,a,r,t,n)):e.group.visible=!1}for(let[e,t]of this.enemyNodes.entries())i.has(e)||(this.scene.remove(t.group),this.enemyNodes.delete(e))}updateSpecimenPose(e,t,n,r,i){let a=Math.sin(t.breathPhase),o=e.chassis===`stalker`,s=e.chassis===`crusher`,c=o?.88:s?1.02:.94;if(e.sawDisc&&(e.sawDisc.rotation.x+=t.state===`WINDUP`||t.state===`ATTACK`?.65:.22),e.heartCore){let n=1+Math.sin(t.breathPhase*2.2)*.14;e.heartCore.scale.setScalar(n)}e.shieldMesh.visible=t.hasShield&&t.shieldIntact,e.shieldMesh.visible&&(e.shieldFrameMat.color.setHex(t.shieldFlashTimer>0?3718648:1976635),e.shieldFrameMat.emissive.setHex(t.shieldFlashTimer>0?165063:0));let l=e.chassis===`stalker`?9330011:e.chassis===`crusher`?0xa88278:e.chassis===`bulwark`?0x997d79:0xb69289,u=e.chassis===`stalker`?5510426:e.chassis===`crusher`?6363678:6035485;if(t.hitFlashTimer>0)e.fleshMat.color.setHex(0xfce7e7),e.fleshMat.emissive.setHex(6693410),e.muscleMat.color.setHex(0xffc9c9);else if(t.isExecutable){let t=Math.sin(n*2.4)>0;e.fleshMat.color.setHex(t?0xdc2626:8133920),e.fleshMat.emissive.setHex(t?7998476:2360324),e.muscleMat.color.setHex(4524554)}else if(t.state===`STUNNED`&&t.stunKind===`electric`){let t=Math.sin(n*3.2)>0;e.fleshMat.color.setHex(t?9684477:l),e.fleshMat.emissive.setHex(t?1920728:0),e.muscleMat.color.setHex(u)}else if(t.state===`STUNNED`)e.fleshMat.color.setHex(l),e.fleshMat.emissive.setHex(1707274),e.muscleMat.color.setHex(u);else if(!t.isAlerted)e.fleshMat.color.setHex(l),e.fleshMat.emissive.setHex(0),e.muscleMat.color.setHex(u);else if(t.poisonStacks>0?(e.fleshMat.color.setHex(7244904),e.fleshMat.emissive.setHex(1456156)):t.slowTimer>0?(e.fleshMat.color.setHex(8231856),e.fleshMat.emissive.setHex(995143)):t.shockVulnTimer>0?(e.fleshMat.color.setHex(0x9a88a8),e.fleshMat.emissive.setHex(2626875)):(e.fleshMat.color.setHex(l),e.fleshMat.emissive.setHex(0)),t.isFleeingOrEvolving){let t=Math.sin(n*4)>0;e.fleshMat.color.setHex(t?0xa21caf:7021094),e.fleshMat.emissive.setHex(t?5774471:2754568),e.muscleMat.color.setHex(0x991b1b)}else e.muscleMat.color.setHex(u);let d=t.isExecutable?0xff2222:t.role===`SEARCH`?0xd97706:t.isAlerted?0x9e1b20:7022635;e.vialMat.color.setHex(d),e.toolTipMat.color.setHex(t.state===`WINDUP`?0xfacc15:t.toolType===`baton`?6333946:0xb0b8c2),e.leftLeg.visible=!t.execLegsSevered,e.rightLeg.visible=!t.execLegsSevered,e.headGroup.visible=!t.execHeadSevered,t.execHeadCrushed?(e.headGroup.position.y=-.38,e.headGroup.scale.set(1.25,.42,1.25)):(e.headGroup.position.y=0,e.headGroup.scale.set(1,1,1)),e.torso.scale.set(1+a*.028,1+a*.022,1+a*.028),e.headGroup.rotation.set(a*.04,t.isBeingExecuted?0:t.headTwitchYaw,t.isBeingExecuted?0:t.headTwitchRoll),e.pelvis.rotation.set(0,0,t.isBeingExecuted?0:t.bodyBankRoll);let f=Math.sin(t.animPhase)*Math.min(1,t.currentSpeed*.34),p=Math.max(0,Math.cos(t.animPhase))*Math.min(1,t.currentSpeed*.34),m=Math.max(0,-Math.cos(t.animPhase))*Math.min(1,t.currentSpeed*.34);if(e.leftKnee.rotation.x=0,e.rightKnee.rotation.x=0,t.isBeingExecuted){let r=t.execStaggerRecoil;if(t.execOnAllFours)e.pelvis.position.y=.52-r*.06,e.torso.rotation.set(-1.25-r*.16,0,Math.sin(n*1.5)*.05),e.leftArm.rotation.set(1.28,0,-.18),e.rightArm.rotation.set(1.28,0,.18),e.leftLeg.rotation.x=.22,e.leftKnee.rotation.x=-1.75,e.rightLeg.rotation.x=.22,e.rightKnee.rotation.x=-1.75;else if(t.execLegsSevered)e.pelvis.position.y=.22-(t.execHeadCrushed?.06:0)-r*.04,e.torso.rotation.set(-.22-(t.execHeadCrushed?.26:0),0,Math.sin(n*2)*.05),e.leftArm.rotation.set(.45,0,-.48),e.rightArm.rotation.set(.45,0,.48);else if(t.execType===`LEG`){let n=t.execProgress>.25?-.82:-.34;e.pelvis.position.y=.78,e.torso.rotation.set(n+r*.15,0,0),e.leftArm.rotation.set(.95,0,-.18),e.rightArm.rotation.set(.95,0,.18),e.leftLeg.rotation.x=.35,e.leftKnee.rotation.x=-.65,e.rightLeg.rotation.x=-.15,e.rightKnee.rotation.x=-.3}else if(t.execType===`WALL`){let n=t.execWallSide===0?-1:t.execWallSide;e.pelvis.position.y=.92,e.torso.rotation.set(-.08,-n*r*.56,n*r*.38),e.leftArm.rotation.set(.55,0,-.45),e.rightArm.rotation.set(.55,0,.45),e.leftLeg.rotation.x=.15,e.leftKnee.rotation.x=-.3,e.rightLeg.rotation.x=-.1}else e.pelvis.position.y=.58,e.torso.rotation.set(-.42-r*.2,0,0),e.leftLeg.rotation.x=.22,e.leftKnee.rotation.x=-1.72,e.rightLeg.rotation.x=.92,e.rightKnee.rotation.x=-.98,e.leftArm.rotation.set(.55,0,-.22),e.rightArm.rotation.set(.55,0,.22)}else if(t.state===`EVOLVING`){let r=Math.sin(n*7.5)*.15;e.pelvis.position.y=.64+t.evolveProgress*.2,e.torso.rotation.set(-.35+r,Math.sin(n*5.2)*.18,r*.7),e.leftArm.rotation.set(.95+r,0,-.65),e.rightArm.rotation.set(.95-r,0,.65),e.leftLeg.rotation.x=.25,e.leftKnee.rotation.x=-1.65,e.rightLeg.rotation.x=.25,e.rightKnee.rotation.x=-1.65}else if(t.y>.12)e.pelvis.position.y=c,e.torso.rotation.set(.28,0,Math.sin(n*2)*.15),e.leftArm.rotation.set(1.15,0,-.45),e.rightArm.rotation.set(1.15,0,.45),e.leftLeg.rotation.x=.45,e.leftKnee.rotation.x=-.5,e.rightLeg.rotation.x=-.25;else if(t.isExecutable)e.pelvis.position.y=.58,e.torso.rotation.set(-.44+a*.04,0,Math.sin(n*1.2)*.06),e.leftLeg.rotation.x=.22,e.leftKnee.rotation.x=-1.72,e.rightLeg.rotation.x=.92,e.rightKnee.rotation.x=-.98,e.leftArm.rotation.set(.58,0,-.22),e.rightArm.rotation.set(.58,0,.22);else if(t.state===`STUNNED`){if(t.stunKind===`electric`)e.pelvis.position.y=c-.04,e.torso.rotation.set(.1,Math.sin(n*4.5)*.14,Math.cos(n*4)*.1),e.leftArm.rotation.set(.55,0,-.52),e.rightArm.rotation.set(.55,0,.52),e.leftLeg.rotation.x=.14,e.leftKnee.rotation.x=-.28,e.rightLeg.rotation.x=-.1;else{let t=Math.sin(n*.48);e.pelvis.position.y=c-.1,e.torso.rotation.set(-.34,t*.16,t*.12),e.leftArm.rotation.set(.38,0,-.25),e.rightArm.rotation.set(.32,0,.25),e.leftLeg.rotation.x=.22,e.leftKnee.rotation.x=-.45,e.rightLeg.rotation.x=-.1,e.rightKnee.rotation.x=-.22}}else if(t.state===`SIDESTEP`)e.pelvis.position.y=.72,e.torso.rotation.set(-.62,.25,t.bodyBankRoll*.8),e.leftArm.rotation.set(-.65,0,-.58),e.rightArm.rotation.set(-.65,0,.58),e.leftLeg.rotation.x=.58,e.leftKnee.rotation.x=-1.05,e.rightLeg.rotation.x=-.35,e.rightKnee.rotation.x=-.45;else if(t.state===`WINDUP`){let r=t.stateProgress,i=1-(1-r)**2.5,a=r>.65?Math.sin(n*16)*.06*(r-.65):0;e.pelvis.position.y=c-.06*i,s?(e.torso.rotation.set(.18*i,-.62*i,a),e.rightArm.rotation.set(.65+.75*i,-.35*i,.25),e.leftArm.rotation.set(.95*i,.35*i,-.25)):o?(e.torso.rotation.set(-.2+.42*i,-.25*i,a),e.rightArm.rotation.set(2.35*i,0,.45),e.leftArm.rotation.set(2.2*i,0,-.45)):(e.torso.rotation.set(.24*i,-.46*i,a),e.rightArm.rotation.set(.35+2.15*i,0,.28),e.leftArm.rotation.set(.55*i,0,-.38)),e.leftLeg.rotation.x=.28*i,e.leftKnee.rotation.x=-.45*i,e.rightLeg.rotation.x=-.24*i}else if(t.state===`ATTACK`){let n=1-(1-t.stateProgress)**3.5;e.pelvis.position.y=c-.1*n,s?(e.torso.rotation.set(-.36*n,-.5+1.15*n,0),e.rightArm.rotation.set(1.42-.28*n,.2*n,.06),e.leftArm.rotation.set(-.35*n,0,-.4)):o?(e.torso.rotation.set(-.58*n,.32*n,0),e.rightArm.rotation.set(2.35-2.15*n,0,.12),e.leftArm.rotation.set(2.2-2.05*n,0,-.12)):(e.torso.rotation.set(-.42*n,-.4+.96*n,0),e.rightArm.rotation.set(2.45-2.05*n,0,.12),e.leftArm.rotation.set(-.35*n,0,-.32)),e.leftLeg.rotation.x=.34,e.leftKnee.rotation.x=-.44,e.rightLeg.rotation.x=-.28}else if(t.state===`RECOVER`){let n=t.stateProgress;e.pelvis.position.y=c-.08*(1-n),e.torso.rotation.set(-.35*(1-n)-.15*n,.35*(1-n),0),e.rightArm.rotation.set(.45,0,.22),e.leftArm.rotation.set(.25,0,-.2),e.leftLeg.rotation.x=.15,e.leftKnee.rotation.x=-.25,e.rightLeg.rotation.x=-.1}else if(t.isAlerted){let r=Math.min(1,t.currentSpeed*.26),i=o?-.46-r*.2:s?-.24-r*.1:-.2-r*.14,l=e.chassis===`harvester`?.11+f*.08:s?f*.12:0;if(e.pelvis.position.y=c+Math.abs(f)*(o?.09:.05)+a*.015,e.torso.rotation.set(i,f*(o?.22:.16),l),e.leftLeg.rotation.x=f*(o?.88:.68)+(o?.28:.12),e.leftKnee.rotation.x=-Math.max(o?.42:.14,p*.85+.22),e.rightLeg.rotation.x=-f*(o?.88:.68)+(o?.28:.12),e.rightKnee.rotation.x=-Math.max(o?.42:.14,m*.85+.22),t.tacticalSignalTimer>0&&!t.isShieldBlocking){let t=Math.sin(n*3.8)*.25;e.leftArm.rotation.set(2.15+t,.18,-.35),e.rightArm.rotation.set(.85-t,0,.25)}else t.isShieldBlocking?(e.leftArm.rotation.set(1.02,.36,-.2),e.rightArm.rotation.set(f*.45+.42,0,.16)):o?(e.leftArm.rotation.set(-.35-f*.42,0,-.45),e.rightArm.rotation.set(-.35+f*.42,0,.45)):(e.leftArm.rotation.set(-f*.55+.28,0,-.18),e.rightArm.rotation.set(f*.48+(s?.72:.4),0,.18))}else if(t.isFeeding){let n=t.feedCycleTime%2.8,r=e=>{let t=Math.max(0,Math.min(1,e));return t*t*(3-2*t)},i=-1.02,a=0,o=0,s=0,c=0,l=0,u=.56,d=1.18;if(n<.45){let e=r(n/.45);u=.58-e*.09,i=-.96-e*.38,s=-.08+e*.52,d=1.05+e*.28}else if(n<1.45){let e=n-.45,t=Math.sin(e*Math.PI*3);u=.49+Math.sin(e*Math.PI*2)*.012,i=-1.34+Math.sin(e*Math.PI*2)*.04,a=t*.05,s=.44+Math.sin(e*Math.PI*4)*.05,c=t*.14,l=Math.cos(e*Math.PI*3)*.12,d=1.33+t*.05}else if(n<1.88){let e=1-(1-(n-1.45)/.43)**2.4;u=.49+e*.12,i=-1.34+e*.54,a=e*.18*(t.spawnX>=0?1:-1),o=e*.12*(t.spawnX>=0?-1:1),s=.44-e*.72,l=e*.26*(t.spawnX>=0?1:-1),d=1.33-e*.28}else{let e=(n-1.88)/.92,o=r(e),c=Math.sin(e*Math.PI*4)*(1-e*.4);u=.61-o*.03,i=-.8-o*.16+c*.025,a=(1-o)*.18*(t.spawnX>=0?1:-1),s=-.28+o*.2+c*.09,l=(1-o)*.24*(t.spawnX>=0?1:-1),d=1.05}e.pelvis.position.y=u,e.torso.rotation.set(i,a,o),e.headGroup.rotation.set(s,c,l),e.leftLeg.rotation.x=.3,e.leftKnee.rotation.x=-1.72,e.rightLeg.rotation.x=.85,e.rightKnee.rotation.x=-1.15,e.leftArm.rotation.set(d,.18,-.26),e.rightArm.rotation.set(d,-.18,.26)}else if(t.currentSpeed>.12){let n=Math.sin(t.animPhase)*.52,r=o?-.38:s?-.26:-.2;e.pelvis.position.y=c+Math.abs(n)*.04+a*.015,e.torso.rotation.set(r+a*.03,n*.14,n*.06),e.leftLeg.rotation.x=n*.65+.1,e.leftKnee.rotation.x=-Math.max(.15,Math.max(0,Math.cos(t.animPhase))*.55+.15),e.rightLeg.rotation.x=-n*.65+.1,e.rightKnee.rotation.x=-Math.max(.15,Math.max(0,-Math.cos(t.animPhase))*.55+.15),e.leftArm.rotation.set(-n*.45+.22,0,-.16),e.rightArm.rotation.set(n*.45+.26,0,.16)}else{let r=o?-.36:s?-.26:-.18;e.pelvis.position.y=c+a*.018,e.torso.rotation.set(r+a*.03,Math.sin(n*.35+t.spawnX)*.18,a*.025),e.leftLeg.rotation.x=.1,e.leftKnee.rotation.x=-.2,e.rightLeg.rotation.x=.1,e.rightKnee.rotation.x=-.2,e.leftArm.rotation.set(.24+a*.05,0,-.14),e.rightArm.rotation.set(.28-a*.05,0,.14)}if(!t.isBeingExecuted&&t.hitFlinchTimer>0){let n=Math.min(1,t.hitFlinchTimer/.3),r=Math.sin(n*Math.PI),i=t.hitFlinchSide;t.hitFlinchZone===`LEGS`?(e.pelvis.position.y-=.24*r,e.leftKnee.rotation.x-=.68*r,e.rightKnee.rotation.x-=.68*r,e.torso.rotation.x-=.32*r):t.hitFlinchZone===`HEAD`?(e.headGroup.rotation.x+=.58*r,e.headGroup.rotation.y+=i*.52*r,e.torso.rotation.x+=.24*r):t.hitFlinchZone===`ARMS`?(e.torso.rotation.y+=i*.45*r,i>0?e.rightArm.rotation.z+=.68*r:e.leftArm.rotation.z-=.68*r):(e.torso.rotation.x-=.36*r,e.torso.rotation.z+=i*.22*r,e.pelvis.position.y-=.08*r)}let h=!t.isBeingExecuted&&!t.isExecutable&&t.state!==`STUNNED`&&(t.role===`SEARCH`||!t.isAlerted);e.searchCone.visible=h,h&&(t.role===`SEARCH`?(e.searchConeMat.color.setHex(0xf59e0b),e.searchConeMat.opacity=.22+Math.sin(n*2.5)*.06):(e.searchConeMat.color.setHex(3718648),e.searchConeMat.opacity=.09));let g=!t.isBeingExecuted&&!t.isExecutable&&t.isAlerted&&(t.role===`FLANK`||t.role===`PERIMETER`||t.role===`SEARCH`||t.role===`HUNT`||t.role===`SURGE`);if(e.tacticalRing.visible=g,g){e.tacticalRing.rotation.z=n*(t.role===`FLANK`?.9:.45);let r=1+(t.tacticalSignalTimer>0?.28:Math.sin(n*1.8)*.08);e.tacticalRing.scale.setScalar(r),t.role===`FLANK`?(e.tacticalRingMat.color.setHex(3718648),e.tacticalRingMat.opacity=.65):t.role===`PERIMETER`?(e.tacticalRingMat.color.setHex(0xf59e0b),e.tacticalRingMat.opacity=.48):t.role===`SEARCH`?(e.tacticalRingMat.color.setHex(0xfde047),e.tacticalRingMat.opacity=.52):(e.tacticalRingMat.color.setHex(0xef4444),e.tacticalRingMat.opacity=.72)}e.spotSign.visible=t.alertFlashTimer>0&&!t.isExecutable,e.spotSign.visible&&(e.spotSign.position.y=t.height+.55+Math.sin(n*2)*.06),e.alertMarker.visible=t.isExecutable&&!t.isBeingExecuted,t.isExecutable&&(e.alertMarker.position.y=t.height+.48+Math.sin(n)*.08,e.alertMarker.rotation.y=n*.4);let _=t.state===`EVOLVING`?1+t.evolveProgress*.48:1;if(e.pelvis.scale.setScalar(_),e.evolveBeacon.visible=t.isFleeingOrEvolving&&!t.isBeingExecuted,e.evolveBeacon.visible){e.evolveBeacon.rotation.y=n*.85;let r=t.state===`EVOLVING`?.85+t.evolveProgress*.95:.65;e.evolveBeacon.scale.set(r,1+t.evolveProgress*.6,r)}e.stunHalo.visible=t.state===`STUNNED`&&!t.isExecutable,e.stunHalo.visible&&(e.stunHalo.position.y=t.height+.36+Math.sin(n*.6)*.04,e.stunHalo.rotation.z=n*.55,e.stunHalo.material.color.setHex(t.stunKind===`electric`?8246268:0xfacc15)),e.hpHolder.visible=!t.isBeingExecuted&&(t.isAlerted||t.hp<t.maxHp);let v=Math.max(0,t.hp/t.maxHp);e.hpBarFill.visible=v>.001,e.hpBarFill.visible&&(e.hpBarFill.scale.x=v,e.hpBarFill.position.x=-(1-v)*.48);let y=Math.atan2(r-t.x,i-t.z);e.hpHolder.rotation.y=y-t.facingYaw}updateElitePose(e,t,n,r,i){let a=Math.sin(t.breathPhase);if(e.heartCore&&e.heartCore.scale.setScalar(1+Math.sin(t.breathPhase*2.4)*.16),t.hitFlashTimer>0)e.fleshMat.color.setHex(0xffffff),e.fleshMat.emissive.setHex(7829367),e.armorMat.color.setHex(0xffffff);else if(t.isExecutable){let t=Math.sin(n*2.4)>0;e.fleshMat.color.setHex(t?0xff2222:8327184),e.fleshMat.emissive.setHex(t?0xaa0000:2490368),e.armorMat.color.setHex(3869194)}else if(t.state===`STUNNED`&&t.stunKind===`electric`){let t=Math.sin(n*3.2)>0;e.fleshMat.color.setHex(t?9684477:6583435),e.fleshMat.emissive.setHex(t?1920728:0),e.armorMat.color.setHex(0xfef08a)}else t.poisonStacks>0?(e.fleshMat.color.setHex(4157258),e.fleshMat.emissive.setHex(1332013)):t.slowTimer>0?(e.fleshMat.color.setHex(4945044),e.fleshMat.emissive.setHex(805486)):t.shockVulnTimer>0?(e.fleshMat.color.setHex(7031690),e.fleshMat.emissive.setHex(3868516)):(e.fleshMat.color.setHex(8009786),e.fleshMat.emissive.setHex(t.state===`WALL_CLING`||t.state===`LEAP_PREP`?3016712:0)),e.armorMat.color.setHex(2369324);let o=t.state===`WINDUP`||t.state===`LEAP_PREP`||t.state===`WALL_CLING`||t.state===`WALL_JUMP`||t.state===`LEAP`;e.eyeMat.color.setHex(o?0xff2626:t.isAlerted?0xc81e1e:8330525),e.spineMat.color.setHex(t.isExecutable?0xdc2626:o?0xe5d6c5:0xcbc0ae),e.bladeEdgeMat.color.setHex(o?0xfacc15:0x9ca3af),e.leftLeg.visible=!t.execLegsSevered,e.rightLeg.visible=!t.execLegsSevered,e.headGroup.visible=!t.execHeadSevered,t.execHeadCrushed?(e.headGroup.position.y=-.45,e.headGroup.scale.set(1.2,.45,1.2)):(e.headGroup.position.y=0,e.headGroup.scale.set(1,1,1)),e.torso.scale.set(1+a*.03,1+a*.025,1+a*.03),e.headGroup.rotation.set(a*.05,t.isBeingExecuted?0:t.headTwitchYaw*.85,t.isBeingExecuted?0:t.headTwitchRoll*.75),e.pelvis.position.set(0,1.32,0),e.pelvis.rotation.set(0,0,t.isBeingExecuted?0:t.bodyBankRoll),e.leftKnee.rotation.x=0,e.rightKnee.rotation.x=0,e.leftFoot.rotation.x=0,e.rightFoot.rotation.x=0;let s=Math.sin(t.animPhase)*Math.min(1,t.currentSpeed*.24);if(t.isBeingExecuted){let n=t.execStaggerRecoil;t.execOnAllFours?(e.pelvis.position.set(0,.72-n*.08,0),e.torso.rotation.set(-1.24-n*.18,0,0),e.upperLeftArm.rotation.set(1.26,0,-.25),e.upperRightArm.rotation.set(1.26,0,.25),e.lowerLeftArm.rotation.set(1.1,0,-.35),e.lowerRightArm.rotation.set(1.1,0,.35),e.leftLeg.rotation.x=.24,e.leftKnee.rotation.x=-1.75,e.rightLeg.rotation.x=.24,e.rightKnee.rotation.x=-1.75):t.execLegsSevered?(e.pelvis.position.set(0,.32-n*.06,0),e.torso.rotation.set(-.24-(t.execHeadCrushed?.3:0),0,0),e.upperLeftArm.rotation.set(.55,0,-.45),e.upperRightArm.rotation.set(.55,0,.45),e.lowerLeftArm.rotation.set(.45,0,-.55),e.lowerRightArm.rotation.set(.45,0,.55)):(e.pelvis.position.set(0,.78,0),e.torso.rotation.set(-.48-n*.2,0,0),e.leftLeg.rotation.x=.24,e.leftKnee.rotation.x=-1.72,e.rightLeg.rotation.x=.9,e.rightKnee.rotation.x=-.96,e.upperLeftArm.rotation.set(.5,0,-.28),e.upperRightArm.rotation.set(.5,0,.28),e.lowerLeftArm.rotation.set(.35,0,-.38),e.lowerRightArm.rotation.set(.35,0,.38))}else if(t.state===`WALL_CLING`){let t=Math.sin(n*5)*.04;e.pelvis.position.set(0,1.18,.22),e.pelvis.rotation.set(-.18,0,0),e.torso.rotation.set(-.36-t,0,0),e.leftLeg.rotation.set(.62,0,-.18),e.leftKnee.rotation.x=-1.85,e.leftFoot.rotation.x=1.25,e.rightLeg.rotation.set(.24,0,.18),e.rightKnee.rotation.x=-1.56,e.rightFoot.rotation.x=1.32,e.lowerLeftArm.rotation.set(-.68,0,-.42),e.lowerRightArm.rotation.set(-.68,0,.42),e.upperLeftArm.rotation.set(1.55,0,-.72),e.upperRightArm.rotation.set(1.72,0,.68)}else if(t.state===`WALL_APPROACH`||t.state===`LEAP_PREP`)e.pelvis.position.set(0,.86,0),e.torso.rotation.set(-.56,0,Math.sin(n*4)*.05),e.leftLeg.rotation.set(.82,0,-.14),e.leftKnee.rotation.x=-1.52,e.leftFoot.rotation.x=.7,e.rightLeg.rotation.set(.82,0,.14),e.rightKnee.rotation.x=-1.52,e.rightFoot.rotation.x=.7,e.upperLeftArm.rotation.set(-.35,0,-.52),e.upperRightArm.rotation.set(-.35,0,.52),e.lowerLeftArm.rotation.set(.72,0,-.45),e.lowerRightArm.rotation.set(.72,0,.45);else if(t.state===`WALL_JUMP`||t.state===`LEAP`)e.pelvis.position.set(0,1.36,0),e.pelvis.rotation.set(-.28,0,0),e.torso.rotation.set(-.42,0,0),e.leftLeg.rotation.set(-.62,0,-.14),e.leftKnee.rotation.x=-.45,e.rightLeg.rotation.set(-.48,0,.14),e.rightKnee.rotation.x=-.35,e.upperLeftArm.rotation.set(2.05,0,-.42),e.upperRightArm.rotation.set(2.15,0,.42),e.lowerLeftArm.rotation.set(1.45,0,-.62),e.lowerRightArm.rotation.set(1.45,0,.62);else if(t.isExecutable)e.pelvis.position.set(0,.78,0),e.torso.rotation.set(-.48,0,Math.sin(n*1.2)*.06),e.leftLeg.rotation.x=.24,e.leftKnee.rotation.x=-1.72,e.rightLeg.rotation.x=.9,e.rightKnee.rotation.x=-.96,e.upperLeftArm.rotation.set(.55,0,-.25),e.upperRightArm.rotation.set(.55,0,.25),e.lowerLeftArm.rotation.set(.35,0,-.35),e.lowerRightArm.rotation.set(.35,0,.35);else if(t.state===`STUNNED`){let r=Math.sin(n*(t.stunKind===`electric`?3.8:.45));e.pelvis.position.set(0,1.18,0),e.torso.rotation.set(-.32,r*.14,r*.1),e.upperLeftArm.rotation.set(.42,0,-.45),e.upperRightArm.rotation.set(.42,0,.45),e.lowerLeftArm.rotation.set(.28,0,-.52),e.lowerRightArm.rotation.set(.28,0,.52)}else if(t.state===`WINDUP`){let n=1-(1-t.stateProgress)**2.5;e.pelvis.position.set(0,1.28-.08*n,0),e.torso.rotation.set(.28*n,-.48*n,0),e.upperRightArm.rotation.set(.5+2.05*n,0,.38),e.upperLeftArm.rotation.set(.4+1.45*n,0,-.48),e.lowerRightArm.rotation.set(.4+1*n,0,.52),e.lowerLeftArm.rotation.set(.4+.75*n,0,-.52),e.leftLeg.rotation.x=.28*n,e.leftKnee.rotation.x=-.38*n,e.rightLeg.rotation.x=-.22*n}else if(t.state===`ATTACK`){let n=1-(1-t.stateProgress)**3.5;e.pelvis.position.set(0,1.18,0),e.torso.rotation.set(-.46*n,-.4+1*n,0),e.upperRightArm.rotation.set(2.5-2.1*n,0,.18),e.upperLeftArm.rotation.set(1.8-1.35*n,0,-.22),e.lowerRightArm.rotation.set(1.3-n,0,.35),e.lowerLeftArm.rotation.set(1.1-.8*n,0,-.35)}else e.pelvis.position.set(0,1.28+Math.abs(s)*.09+a*.025,0),e.torso.rotation.set(-.3+a*.04,s*.2,s*.06),e.leftLeg.rotation.x=s*.72+.16,e.leftKnee.rotation.x=-Math.max(.15,-s*.65+.32),e.rightLeg.rotation.x=-s*.72+.16,e.rightKnee.rotation.x=-Math.max(.15,s*.65+.32),e.upperLeftArm.rotation.set(-s*.65+.45,0,-.32),e.upperRightArm.rotation.set(s*.65+.52,0,.32),e.lowerLeftArm.rotation.set(s*.7+.55,0,-.52),e.lowerRightArm.rotation.set(-s*.7+.55,0,.52);if(!t.isBeingExecuted&&t.hitFlinchTimer>0){let n=Math.min(1,t.hitFlinchTimer/.3),r=Math.sin(n*Math.PI),i=t.hitFlinchSide;t.hitFlinchZone===`LEGS`?(e.pelvis.position.y-=.22*r,e.leftKnee.rotation.x-=.45*r,e.rightKnee.rotation.x-=.45*r):t.hitFlinchZone===`HEAD`?(e.headGroup.rotation.x+=.45*r,e.headGroup.rotation.y+=i*.4*r):(e.torso.rotation.x-=.26*r,e.torso.rotation.y+=i*.25*r)}let c=!t.isBeingExecuted&&!t.isExecutable&&(t.role===`SEARCH`||!t.isAlerted);e.searchCone.visible=c,c&&(e.searchConeMat.color.setHex(t.role===`SEARCH`?0xf97316:0xfacc15),e.searchConeMat.opacity=t.role===`SEARCH`?.24:.09),e.tacticalRing.visible=t.isAlerted&&!t.isBeingExecuted&&!t.isExecutable,e.tacticalRing.visible&&(e.tacticalRing.rotation.z=-n*.55,e.tacticalRingMat.color.setHex(t.role===`SEARCH`?0xf59e0b:0xef4444)),e.spotSign.visible=t.alertFlashTimer>0&&!t.isExecutable,e.spotSign.visible&&(e.spotSign.position.y=3.4+Math.sin(n*2)*.08),e.alertMarker.visible=t.isExecutable&&!t.isBeingExecuted,t.isExecutable&&(e.alertMarker.position.y=3.32+Math.sin(n)*.1,e.alertMarker.rotation.y=n*.45),e.stunHalo.visible=t.state===`STUNNED`&&!t.isExecutable,e.stunHalo.visible&&(e.stunHalo.position.y=3.15+Math.sin(n*.6)*.05,e.stunHalo.rotation.z=n*.55,e.stunHalo.material.color.setHex(t.stunKind===`electric`?8246268:0xfacc15)),e.hpHolder.visible=!t.isBeingExecuted&&(t.isAlerted||t.hp<t.maxHp);let l=Math.max(0,t.hp/t.maxHp);e.hpBarFill.visible=l>.001,e.hpBarFill.visible&&(e.hpBarFill.scale.x=l,e.hpBarFill.position.x=-(1-l)*.76);let u=Math.atan2(r-t.x,i-t.z);e.hpHolder.rotation.y=u-t.facingYaw}updateRollerPose(e,t,n,r,i){e.spinner.rotation.x=-t.rollAngle,t.hitFlashTimer>0?(e.shellMat.color.setHex(0xffffff),e.coreMat.color.setHex(0xffffff)):t.state===`STUNNED`?(e.shellMat.color.setHex(6333946),e.coreMat.color.setHex(0xfef08a)):(e.shellMat.color.setHex(2503224),e.coreMat.color.setHex(Math.sin(n*3)>0?8702998:0xf97316));let a=Math.max(.01,t.hp/t.maxHp);e.hpBarFill.scale.x=a,e.hpBarFill.position.x=-(1-a)*.32;let o=Math.atan2(r-t.x,i-t.z);e.hpBarFill.parent.rotation.y=o-t.facingYaw}syncThrownWeapon(e){if(!e.isActive){this.thrownHammerGroup.visible=!1;return}this.thrownHammerGroup.visible=!0,this.thrownHammerGroup.position.set(e.x,e.y,e.z),this.thrownHammerGroup.rotation.set(0,e.spinAngle,0);let t=e.overloadFlash>.05;this.thrownHalo.visible=e.state===`HOVER`||t,this.thrownHaloMat.color.setHex(t?8246268:3718648);let n=t?1.45:1+Math.sin(performance.now()*.015)*.1;this.thrownHalo.scale.setScalar(n)}syncFieldCards(e){let t=performance.now()*.003,n=new Set;for(let r of e){if(r.collected)continue;n.add(r.id);let e=this.fieldCardMeshes.get(r.id);if(!e){let t=u[r.cardId];e=new R;let n=new B(new V(.56,.86,.06),new z({color:t.color})),i=new B(new V(.42,.72,.08),new z({color:988970})),a=new B(new Zi(.18,0),new z({color:0xffffff,wireframe:!0})),o=new B(new ta(.68,.035,6,18),new z({color:t.color})),s=new B(new H(.08,.24,3.2,8,1,!0),new z({color:t.color,transparent:!0,opacity:.22,side:2,depthWrite:!1}));s.position.y=-1.5,e.add(n,i,a,o,s),this.fieldCardMeshes.set(r.id,e),this.scene.add(e)}e.position.set(r.x,r.y+Math.sin(t+r.x)*.16,r.z),e.children[0].rotation.y=t*1.4,e.children[1].rotation.y=t*1.4,e.children[2].rotation.y=-t*2.2,e.children[3].rotation.x=t*1.1,e.children[3].rotation.y=t*.8}for(let[e,t]of this.fieldCardMeshes.entries())n.has(e)||(this.disposeObject3D(t),this.scene.remove(t),this.fieldCardMeshes.delete(e))}syncSpecialFx(e,t){for(;this.specialFxGroup.children.length>0;){let e=this.specialFxGroup.children[0];this.disposeObject3D(e),this.specialFxGroup.remove(e)}let n=performance.now()*.008;for(let t of e){let e=Math.min(1,t.age/t.duration),r=e<.85?1+Math.sin(n*3)*.12:Math.max(.15,(1-e)*6.5),i=new R;i.position.set(t.x,t.y,t.z);let a=new B(new ea(.62*r,12,10),new z({color:328202})),o=new B(new ta(1.18*r,.09,6,20),new z({color:0xa855f7}));o.rotation.x=Math.PI*.35,o.rotation.y=n;let s=new B(new $i(1.4*r,2.35*r,22),new z({color:0xe879f9,transparent:!0,opacity:.45,side:2,depthWrite:!1}));s.rotation.x=-Math.PI*.5+.25,s.rotation.z=-n*1.4,i.add(a,o,s),this.specialFxGroup.add(i)}for(let e of t){let t=new R;t.position.set(e.x,e.y,e.z),t.rotation.y=e.spin;let n=new B(new $i(e.radius*.52,e.radius,18,1,0,Math.PI*1.35),new z({color:0xef4444,transparent:!0,opacity:.86,side:2,depthWrite:!1}));n.rotation.x=-Math.PI*.5;let r=new B(new $i(e.radius*.84,e.radius*1.06,18,1,0,Math.PI*1.25),new z({color:0xfef08a,transparent:!0,opacity:.9,side:2,depthWrite:!1}));r.rotation.x=-Math.PI*.5,r.position.y=.03,t.add(n,r),this.specialFxGroup.add(t)}}syncProps(e){let t=new Set;for(let n of e){t.add(n.id);let e=this.propMeshes.get(n.id);e||(e=this.createPropMesh(n),this.propMeshes.set(n.id,e),this.scene.add(e)),n.state===`BROKEN`?e.visible=!1:(e.visible=!0,e.scale.setScalar(n.state===`HELD`?.68:1),e.position.set(n.x,n.y+n.height*.5,n.z),n.state===`THROWN`||n.state===`HELD`?e.rotation.set(n.spinAngle*.6,n.spinAngle,0):e.rotation.set(0,0,0))}for(let[e,n]of this.propMeshes.entries())t.has(e)||(this.scene.remove(n),this.propMeshes.delete(e))}syncProjectilesAndFx(e,t,n,r,i){for(;this.boltTrailGroup.children.length>0;){let e=this.boltTrailGroup.children[0];e.geometry.dispose(),e.material.dispose(),this.boltTrailGroup.remove(e)}let a=new Set;for(let t of e){a.add(t.id);let e=this.boltVisualMap.get(t.id);if(e||(e=this.createWorldBoltMesh(t.shape,t.color),this.boltVisualMap.set(t.id,e),this.scene.add(e)),e.position.set(t.x,t.y,t.z),e.lookAt(t.x+t.vx,t.y+t.vy,t.z+t.vz),e.scale.setScalar(t.isRicochet?1.45:1),t.trail.length>=2){let e=t.trail.map(([e,t,n])=>new L(e,t,n)),n=new $r().setFromPoints(e),r=new ji({color:t.isRicochet?0xbae6fd:t.trailColor});this.boltTrailGroup.add(new zi(n,r))}}for(let[e,t]of this.boltVisualMap.entries())a.has(e)||(this.scene.remove(t),this.boltVisualMap.delete(e));for(;this.fxGroup.children.length>0;){let e=this.fxGroup.children[0];e.geometry.dispose(),e.material.dispose(),this.fxGroup.remove(e)}for(let e of t){let t=new ji({color:e.color}),n=[];for(let t=0;t<e.points.length-1;t++){let[r,i,a]=e.points[t],[o,s,c]=e.points[t+1];for(let e=0;e<=5;e++){let t=e/5,l=e===0||e===5?0:.24;n.push(new L(r+(o-r)*t+(Math.random()*2-1)*l,i+(s-i)*t+(Math.random()*2-1)*l,a+(c-a)*t+(Math.random()*2-1)*l))}}let r=new $r().setFromPoints(n);this.fxGroup.add(new zi(r,t))}for(;this.ringGroup.children.length>0;){let e=this.ringGroup.children[0];e.geometry.dispose(),e.material.dispose(),this.ringGroup.remove(e)}for(let e of n){let t=Math.min(1,e.age/e.duration),n=.4+(e.maxRadius-.4)*(1-(1-t)**2),r=new B(new $i(Math.max(.08,n-.48),n,26),new z({color:e.color,transparent:!0,opacity:(1-t)*.88,side:2}));r.rotation.x=-Math.PI/2,r.position.set(e.x,e.y,e.z),this.ringGroup.add(r)}for(;this.slashGroup.children.length>0;){let e=this.slashGroup.children[0];e.geometry.dispose(),e.material.dispose(),this.slashGroup.remove(e)}for(let e of r){let t=Math.min(1,e.age/e.duration),n=(1-t)**1.4,r=.85+t*.35,i=e.vertical||e.upward?Math.PI*.72:Math.PI*.92,a=[[e.radius*.45*r,e.radius*r,.48*n,0],[e.radius*.84*r,e.radius*1.15*r,.3*n,.12]];for(let[n,r,o,s]of a){let a=new B(new $i(n,r,20,1,0,i),new z({color:e.upward?0xfde68a:s===0?0xe2e8f0:0xbae6fd,transparent:!0,opacity:o,side:2,depthWrite:!1}));if(a.rotation.order=`YXZ`,e.vertical)a.position.set(e.x,e.y+.15,e.z),a.rotation.y=e.yaw+Math.PI*.5,a.rotation.z=-.35+t*1.45;else if(e.upward)a.position.set(e.x,e.y-.1+t*.35,e.z),a.rotation.y=e.yaw+Math.PI*.5+.35,a.rotation.x=.42,a.rotation.z=1.65-t*1.65;else{a.position.set(e.x,e.y+s,e.z);let n=e.dir*(-1.05+t*2.1);a.rotation.y=e.yaw+n,a.rotation.x=-Math.PI*.5+.08,a.rotation.z=e.tiltZ}this.slashGroup.add(a)}}for(;this.sparkGroup.children.length>0;){let e=this.sparkGroup.children[0];e.geometry.dispose(),e.material.dispose(),this.sparkGroup.remove(e)}for(let e of i){let t=Math.min(1,e.age/e.duration),n=t*1.45,r=Math.max(0,n-.32),i=new ji({color:e.color,transparent:!0,opacity:1-t});for(let[a,o,s]of e.dirs){let c=-1.8*t*t,l=-1.8*Math.max(0,t-.08)*Math.max(0,t-.08),u=[new L(e.x+a*r,e.y+o*r+l,e.z+s*r),new L(e.x+a*n,e.y+o*n+c,e.z+s*n)],d=new $r().setFromPoints(u);this.sparkGroup.add(new zi(d,i))}}}createWorldBoltMesh(e,t){let n=new R,r=new z({color:t}),i=new z({color:0xe0f2fe});switch(e){case`needle`:{let e=new B(new qi(.08,.52,4),r);e.rotation.x=Math.PI*.5,n.add(e);break}case`prism`:{let e=new B(new Zi(.14,0),r);e.scale.set(.7,.7,1.9),n.add(e);break}case`ring_dart`:{let e=new B(new qi(.08,.42,5),i);e.rotation.x=Math.PI*.5;let t=new B(new ta(.16,.03,5,10),r);n.add(e,t);break}case`spear`:{let e=new B(new H(.04,.08,.55,5),r);e.rotation.x=Math.PI*.5;let t=new B(new V(.28,.04,.14),i);n.add(e,t);break}case`star_lance`:{let e=new B(new Zi(.13,0),i),t=new B(new V(.36,.05,.07),r),a=new B(new V(.05,.36,.07),r);n.add(e,t,a);break}case`gemini_star`:{let e=new z({color:8490232}),t=new z({color:0xfef08a}),r=new B(new Zi(.14,0),t),i=new qi(.08,.36,4),a=[[0,.2,0,0,0],[0,-.2,0,Math.PI,0],[.2,0,0,0,-Math.PI*.5],[-.2,0,0,0,Math.PI*.5]];for(let[t,r,o,s,c]of a){let a=new B(i,e);a.position.set(t,r,o),a.rotation.set(s,0,c),n.add(a)}let o=new B(new ta(.22,.024,5,14),new z({color:3718648}));o.rotation.x=.55,n.add(r,o);break}}return n}createSpecimenNode(e,t){let n=new R,r=new U({color:0xb69289}),i=new U({color:6035485}),a=new U({color:0xd1c7b7}),o=new U({color:2435118}),s=new U({color:5001303}),c=new U({color:5391675}),l=new U({color:7027739}),u=new z({color:0xb0b8c2}),d=new z({color:0x9e1b20}),f=new U({color:2303531}),p=new z({color:6583435,transparent:!0,opacity:.34,side:2}),m=e===`stalker`,h=e===`crusher`,g=e===`bulwark`,_=new R;_.position.set(0,m?.88:h?1.02:.94,0);let v=new B(new H(h?.26:m?.16:.21,h?.22:.17,.2,9),o),y=new B(new ta(h?.26:m?.18:.22,.032,6,12),s);y.rotation.x=Math.PI*.5,_.add(v,y);let b=new R;b.position.set(0,.14,0);let x=new B(new H(m?.11:.15,m?.09:.13,.26,8),i);x.position.set(0,.13,0),b.add(x);for(let e=0;e<4;e++){let t=new B(new Zi(.065,0),a);t.position.set(0,.08+e*.15,.17+(e===2?.04:0)),b.add(t)}let S=null;if(m){let e=new B(new Xi(.25,1),r);e.scale.set(.95,1.15,.85),e.position.set(0,.42,-.02);let t=new B(new ta(.22,.028,6,12),o);t.rotation.x=Math.PI*.42,t.position.set(0,.56,-.04),S=new B(new Zi(.11,0),d),S.position.set(0,.44,-.2),b.add(e,t,S);for(let e=0;e<3;e++){let t=new B(new ea(.08-e*.01,7,6),i);t.position.set(0,.56-e*.14,.22-e*.02);let n=new B(new qi(.034,.24,4),a);n.rotation.x=.72,n.position.set(0,.62-e*.14,.28-e*.02),b.add(t,n)}}else if(h){let e=new B(new Yi(.35,0),r);e.scale.set(1.15,1.02,.92),e.position.set(0,.46,0);let t=new B(new ea(.22,9,7),c);t.position.set(.36,.64,0);let n=new B(new H(.16,.16,.54,10),new U({color:7017496,transparent:!0,opacity:.68}));n.position.set(-.08,.54,.28);let i=new B(new H(.18,.18,.07,10),o);i.position.set(-.08,.82,.28);let a=i.clone();a.position.set(-.08,.26,.28);let s=new B(new H(.055,.065,.62,8),c);s.position.set(.18,.62,.26),s.rotation.z=-.18,S=new B(new ea(.12,8,6),d),S.position.set(.04,.48,-.28),b.add(e,t,n,i,a,s,S)}else if(g){let e=new B(new H(.3,.24,.46,10),r);e.scale.set(1.12,1,.78),e.position.set(0,.44,0);let t=new B(new H(.32,.28,.26,10,1,!1,-1.1,2.2),o);t.rotation.y=Math.PI,t.position.set(0,.46,-.02);for(let e of[-1,1]){let t=new B(new ea(.18,8,6,0,Math.PI*2,0,Math.PI*.6),s);t.position.set(e*.37,.6,0),b.add(t)}let n=new B(new H(.11,.11,.42,8),o);n.position.set(0,.48,.24),S=new B(new H(.065,.065,.28,8),d),S.position.set(0,.48,.31),b.add(e,t,n,S)}else{let e=new B(new Xi(.28,1),r);e.scale.set(1.05,1.05,.84),e.position.set(0,.44,.02),S=new B(new Zi(.13,0),d),S.position.set(0,.44,-.18),b.add(e,S);for(let e of[.34,.45,.56]){let t=new B(new ta(.24,.024,5,12,Math.PI*1.1),a);t.rotation.x=Math.PI*.5,t.rotation.z=Math.PI*.95,t.position.set(0,e,-.02),b.add(t)}let t=new B(new Yi(.19,0),i);t.scale.set(1.1,.9,1),t.position.set(-.22,.62,.08);let n=new B(new H(.03,.03,.48,6),a);n.rotation.z=Math.PI*.5,n.position.set(0,.62,-.15),b.add(t,n);for(let e of[-.26,-.17]){let t=new B(new H(.03,.038,.36,7),o);t.rotation.z=.24,t.position.set(e,.78,.14),b.add(t)}}let C=new R,w=h?.88:m?.82:.81,T=new B(new H(.09,.13,.18,7),i);if(T.position.set(0,w-.14,m?-.1:-.02),C.add(T),m){let e=new B(new qi(.17,.42,5),o);e.rotation.x=-Math.PI*.54,e.position.set(0,w,-.18);let t=new B(new ta(.11,.018,5,10,Math.PI),d);t.rotation.x=Math.PI*.5,t.rotation.z=Math.PI,t.position.set(0,w+.02,-.24);for(let e of[-1,1]){let t=new B(new H(.01,.018,.34,5),s);t.rotation.x=.7,t.rotation.z=-e*.35,t.position.set(e*.12,w+.16,-.02),C.add(t)}C.add(e,t)}else if(h){let e=new B(new Yi(.21,0),r);e.position.set(0,w,-.03);let t=new B(new H(.16,.18,.24,8),c);t.position.set(.08,w+.02,-.08);let n=new B(new H(.065,.075,.1,8),d);n.rotation.x=Math.PI*.5,n.position.set(.08,w+.04,-.22),C.add(e,t,n)}else if(g){let e=new B(new ea(.2,10,8),o);e.position.set(0,w+.02,-.02);let t=new B(new H(.19,.19,.08,10,1,!1,-.8,1.6),d);t.rotation.y=Math.PI,t.position.set(0,w+.03,-.06);let n=new B(new H(.07,.08,.12,8),s);n.rotation.x=Math.PI*.5,n.position.set(0,w-.08,-.2),C.add(e,t,n)}else{let e=new B(new Xi(.18,0),r);e.position.set(0,w,-.02);let t=new B(new H(.085,.095,.16,8),o);t.rotation.x=Math.PI*.5,t.position.set(-.04,w+.03,-.16);let n=new B(new Ki(.068,8),d);n.rotation.y=Math.PI,n.position.set(-.04,w+.03,-.245);let a=new B(new ta(.11,.03,5,8,Math.PI),i);a.rotation.x=Math.PI*.5,a.position.set(0,w-.1,-.11),C.add(e,t,n,a)}let E=new z({color:0xf59e0b,transparent:!0,opacity:.18,side:2,depthWrite:!1}),D=new B(new qi(1.45,5.8,12,1,!0),E);D.rotation.x=-Math.PI*.5,D.position.set(0,w,-3.15),D.visible=!1,C.add(D),b.add(C);let O=null,k=n=>{let a=new R,d=h?.42:m?.3:.36;a.position.set(n*d,h?.56:.52,0);let f=new B(new ea(h?.13:m?.09:.105,8,6),n===1&&!g?o:i),p=new B(new H(h?.09:m?.052:.072,m?.042:.058,.36,7),n===1&&(e===`harvester`||h)?s:r);p.position.set(0,-.19,0);let _=new B(new ea(m?.058:.076,7,6),c);_.position.set(0,-.37,0);let v=new B(new H(m?.048:.062,m?.036:.052,.34,7),n===1||m?o:r);if(v.position.set(0,-.54,0),a.add(f,p,_,v),m){let e=new B(new H(.052,.042,.18,6),s);e.rotation.x=Math.PI*.5,e.position.set(0,-.7,-.1);let t=new B(new qi(.048,.78,4),u);t.rotation.x=-Math.PI*.56,t.position.set(0,-.74,-.5),a.add(e,t)}else if(n===1){if(t===`saw`){let e=new B(new H(.095,.085,.44,8),o);e.rotation.x=Math.PI*.5,e.position.set(0,-.71,-.24);let t=new B(new ta(.25,.035,5,10,Math.PI),l);t.rotation.y=Math.PI*.5,t.position.set(0,-.68,-.52),O=new B(new H(.25,.25,.032,12),u),O.rotation.z=Math.PI*.5,O.position.set(0,-.71,-.55),a.add(e,t,O)}else if(t===`lance`||t===`wrench`){let e=new B(new H(.088,.075,.52,8),c);e.rotation.x=Math.PI*.5,e.position.set(0,-.71,-.22);let t=new B(new H(.036,.048,1.05,8),s);t.rotation.x=Math.PI*.5,t.position.set(0,-.71,-.86);let n=new B(new qi(.085,.48,5),u);n.rotation.x=-Math.PI*.5,n.position.set(0,-.71,-1.56),a.add(e,t,n)}else{let e=new B(new H(.036,.032,.78,7),o);e.rotation.x=Math.PI*.5,e.position.set(0,-.71,-.34);let t=new B(new ta(.07,.018,5,10),c);t.position.set(0,-.71,-.72);for(let e of[-.055,.055]){let t=new B(new qi(.022,.24,5),u);t.rotation.x=-Math.PI*.5,t.position.set(e,-.71,-.85),a.add(t)}a.add(e,t)}}else{let e=new B(new Yi(h?.1:.068,0),i);e.position.set(0,-.71,0),a.add(e);for(let e of[-.04,0,.04]){let t=new B(new qi(.016,.16,4),s);t.rotation.x=Math.PI,t.position.set(e,-.82,-.02),a.add(t)}}return a},A=k(-1),j=k(1),M=new R,N=new B(new H(.56,.56,.96,10,1,!0,-.78,1.56),p);N.rotation.y=Math.PI,N.position.set(0,.04,.36);let ee=new B(new H(.58,.58,.14,10,1,!0,-.82,1.64),f);ee.rotation.y=Math.PI,ee.position.set(0,.52,.36);let te=ee.clone();te.position.set(0,-.44,.36);let ne=new B(new H(.59,.59,.08,10,1,!0,-.8,1.6),l);ne.rotation.y=Math.PI,ne.position.set(0,-.3,.36),M.add(N,ee,te,ne),M.position.set(-.08,-.58,-.2),M.visible=!1,A.add(M),b.add(A,j),_.add(b);let P=e=>{let t=new R;t.position.set(e*(h?.19:.15),-.05,0);let n=new B(new ea(m?.082:.1,7,6),i),a=new B(new H(h?.105:m?.072:.088,m?.055:.072,.42,7),r);a.position.set(0,-.23,m?-.05:0),m&&(a.rotation.x=.24),t.add(n,a);let l=new R;l.position.set(0,-.44,m?-.1:0);let u=new B(new Zi(.08,0),c),d=new B(new H(m?.042:.07,m?.032:.055,.44,7),m||g?o:s);if(d.position.set(0,-.22,m?.07:0),m&&(d.rotation.x=-.32),l.add(u,d),m)for(let e of[-.045,.045]){let t=new B(new qi(.024,.22,4),s);t.rotation.x=-Math.PI*.46,t.position.set(e,-.43,-.05),l.add(t)}else{let e=new B(new H(.085,.11,.09,7),o);e.scale.set(.9,1,1.45),e.position.set(0,-.43,-.04),l.add(e)}return t.add(l),{legRoot:t,kneePivot:l}},re=P(-1),ie=P(1);_.add(re.legRoot,ie.legRoot),n.add(_);let ae=new z({color:3718648,transparent:!0,opacity:.55,side:2,depthWrite:!1}),oe=new B(new $i(.62,.78,16,1,0,Math.PI*1.45),ae);oe.rotation.x=-Math.PI*.5,oe.position.y=.04,oe.visible=!1;let se=new B(new Zi(.18,0),new z({color:0xff2222}));se.position.set(0,2.48,0),se.visible=!1;let ce=new B(new V(.12,.42,.12),new z({color:0xfacc15}));ce.position.set(0,2.55,0),ce.visible=!1;let le=new R;le.position.set(0,h?2.42:2.26,0);let ue=new B(new Qi(1.06,.18),new z({color:0xe2e8f0,side:2})),de=new B(new Qi(1,.13),new z({color:1970452,side:2}));de.position.z=.005;let fe=new B(new Qi(.96,.1),new z({color:0xff3b3b,side:2}));fe.position.z=.012,le.add(ue,de,fe);let pe=new B(new ta(.28,.035,5,14),new z({color:0xfacc15}));pe.rotation.x=Math.PI*.5,pe.position.set(0,2.36,0),pe.visible=!1;let me=new R,he=new B(new H(.18,.42,6.8,8,1,!0),new z({color:0xd946ef,transparent:!0,opacity:.34,side:2,depthWrite:!1}));he.position.y=3.4;let ge=new B(new ta(.82,.06,6,16),new z({color:4906624}));ge.rotation.x=Math.PI*.5,ge.position.y=1.1;let _e=new B(new ta(.62,.055,6,16),new z({color:0xe879f9}));return _e.rotation.x=Math.PI*.5,_e.position.y=2.4,me.add(he,ge,_e),me.visible=!1,n.add(oe,se,ce,pe,me,le),{kind:`grunt`,chassis:e,group:n,pelvis:_,torso:b,headGroup:C,leftArm:A,rightArm:j,leftLeg:re.legRoot,rightLeg:ie.legRoot,leftKnee:re.kneePivot,rightKnee:ie.kneePivot,sawDisc:O,heartCore:S,shieldMesh:M,shieldFrameMat:f,fleshMat:r,muscleMat:i,vialMat:d,toolTipMat:u,searchCone:D,searchConeMat:E,tacticalRing:oe,tacticalRingMat:ae,hpBarFill:fe,hpHolder:le,alertMarker:se,spotSign:ce,stunHalo:pe,evolveBeacon:me}}createEliteMutantNode(){let e=new R,t=new U({color:8009786}),n=new U({color:5509910}),r=new U({color:2369324}),i=new U({color:5062968}),a=new U({color:0xd1c7b7}),o=new z({color:0xcbc0ae}),s=new z({color:0xb91c1c}),c=new z({color:0x9ca3af}),l=new R;l.position.set(0,1.32,0);let u=new B(new H(.34,.28,.28,9),r),d=new B(new ta(.36,.045,6,14),i);d.rotation.x=Math.PI*.5,l.add(u,d);let f=new R;f.position.set(0,.2,0);let p=new B(new H(.24,.2,.34,8),n);p.position.y=.16;let m=new B(new Xi(.46,1),t);m.scale.set(1.12,.92,.82),m.position.set(0,.6,-.02);let h=new B(new Yi(.17,0),new U({color:9377820}));h.position.set(0,.62,-.34);for(let e of[.42,.56,.7]){let t=new B(new ta(.41,.036,5,12,Math.PI*1.15),a);t.rotation.x=Math.PI*.5,t.rotation.z=Math.PI*.92,t.position.set(0,e,-.02),f.add(t)}let g=new B(new ta(.44,.042,6,14),r);g.rotation.x=Math.PI*.45,g.position.set(0,.62,-.02),f.add(p,m,h,g);for(let[e,t,n,r,i]of[[0,.96,.28,.48,.66],[-.26,.88,.26,.58,.52],[.26,.88,.26,.58,.52]]){let a=new B(new qi(.1,i,5),o);a.position.set(e,t,n),a.rotation.x=r,f.add(a)}for(let e of[-1,1]){let t=new B(new ta(.26,.045,6,10,Math.PI),i);t.rotation.z=e*.4,t.position.set(e*.46,.84,0),f.add(t)}let _=new R,v=new B(new H(.14,.18,.2,7),n);v.position.set(0,.92,-.06);let y=new B(new Yi(.24,0),t);y.scale.set(1.05,.92,1.25),y.position.set(0,1.12,-.14);let b=new B(new ta(.23,.032,6,12),r);b.rotation.x=Math.PI*.42,b.position.set(0,1.15,-.12);let x=new B(new qi(.11,.36,4),r);x.rotation.x=-.7,x.position.set(0,1.34,-.02);let S=new B(new Zi(.055,0),s);S.position.set(0,1.18,-.37);let C=new B(new Zi(.048,0),s);C.position.set(-.11,1.13,-.35);let w=C.clone();w.position.x=.11;let T=new B(new ta(.14,.04,5,8,Math.PI),n);T.rotation.x=Math.PI*.5,T.position.set(0,.96,-.22);let E=new qi(.026,.12,4);for(let e of[-.09,-.03,.03,.09]){let t=new B(E,a);t.rotation.x=Math.PI,t.position.set(e,1.03,-.33),_.add(t)}let D=new z({color:0xf97316,transparent:!0,opacity:.2,side:2,depthWrite:!1}),O=new B(new qi(1.85,7.2,12,1,!0),D);O.rotation.x=-Math.PI*.5,O.position.set(0,1.12,-3.9),O.visible=!1,_.add(v,y,b,x,S,C,w,T,O),f.add(_);let k=e=>{let o=new R;o.position.set(e*.56,.78,-.02);let s=new B(new Yi(.17,0),r),l=new B(new H(.11,.095,.5,7),t);l.position.y=-.28;let u=new B(new ea(.11,7,6),i);u.position.y=-.54;let d=new B(new H(.1,.08,.48,7),e===1?r:t);if(d.position.y=-.78,o.add(s,l,u,d),e===1){let e=new B(new H(.08,.09,.36,8),i);e.rotation.x=Math.PI*.5,e.position.set(0,-1.02,-.2);let t=new B(new qi(.12,1.15,4),r);t.rotation.x=-Math.PI*.5,t.scale.set(.35,1,1.15),t.position.set(0,-1.04,-.84);let n=new B(new qi(.09,1.18,4),c);n.rotation.x=-Math.PI*.5,n.scale.set(.22,1,.7),n.position.set(0,-1.14,-.86),o.add(e,t,n)}else{let e=new B(new Yi(.14,0),n);e.position.y=-1.02,o.add(e);for(let e of[-.07,0,.07]){let t=new B(new qi(.034,.48,4),a);t.rotation.x=-Math.PI*.58,t.position.set(e,-1.06,-.26),o.add(t)}}return o},A=e=>{let t=new R;t.position.set(e*.44,.36,-.06);let n=new B(new ea(.11,7,6),i),o=new B(new H(.07,.055,.38,6),r);o.position.set(e*.12,-.18,-.05),o.rotation.z=e*.45;let s=new B(new qi(.052,.62,4),a);return s.rotation.x=-Math.PI*.55,s.position.set(e*.22,-.36,-.28),t.add(n,o,s),t},j=k(-1),M=k(1),N=A(-1),ee=A(1);f.add(j,M,N,ee),l.add(f);let te=e=>{let o=new R;o.position.set(e*.24,-.06,0);let s=new B(new ea(.14,8,6),n),c=new B(new H(.135,.105,.62,7),t);c.position.y=-.31,o.add(s,c);let l=new R;l.position.set(0,-.62,0);let u=new B(new Yi(.12,0),i),d=new B(new H(.1,.075,.62,7),r);d.position.y=-.31,l.add(u,d);let f=new R;f.position.set(0,-.62,0);let p=new B(new H(.14,.17,.1,7),r);p.scale.set(.95,1,1.35),p.position.set(0,-.03,-.08),f.add(p);for(let e of[-.08,0,.08]){let t=new B(new qi(.034,.24,4),a);t.rotation.x=-Math.PI*.45,t.position.set(e,-.04,-.3),f.add(t)}return l.add(f),o.add(l),{legRoot:o,kneePivot:l,footPivot:f}},ne=te(-1),P=te(1);l.add(ne.legRoot,P.legRoot),e.add(l);let re=new z({color:0xef4444,transparent:!0,opacity:.55,side:2,depthWrite:!1}),ie=new B(new $i(.88,1.08,20,1,0,Math.PI*1.6),re);ie.rotation.x=-Math.PI*.5,ie.position.y=.04,ie.visible=!1;let ae=new B(new Zi(.26,0),new z({color:0xff2222}));ae.position.set(0,3.32,0),ae.visible=!1;let oe=new B(new V(.18,.56,.18),new z({color:0xff3b30}));oe.position.set(0,3.4,0),oe.visible=!1;let se=new R;se.position.set(0,3.05,0);let ce=new B(new Qi(1.66,.25),new z({color:0xfde047,side:2})),le=new B(new Qi(1.58,.19),new z({color:1970452,side:2}));le.position.z=.005;let ue=new B(new Qi(1.52,.15),new z({color:0xff6b1a,side:2}));ue.position.z=.012,se.add(ce,le,ue);let de=new B(new ta(.42,.045,5,16),new z({color:0xfacc15}));return de.rotation.x=Math.PI*.5,de.position.set(0,3.15,0),de.visible=!1,e.add(ie,ae,oe,de,se),{kind:`elite`,group:e,pelvis:l,torso:f,headGroup:_,upperLeftArm:j,upperRightArm:M,lowerLeftArm:N,lowerRightArm:ee,leftLeg:ne.legRoot,rightLeg:P.legRoot,leftKnee:ne.kneePivot,rightKnee:P.kneePivot,leftFoot:ne.footPivot,rightFoot:P.footPivot,heartCore:h,fleshMat:t,armorMat:r,spineMat:o,eyeMat:s,bladeEdgeMat:c,searchCone:O,searchConeMat:D,tacticalRing:ie,tacticalRingMat:re,hpBarFill:ue,hpHolder:se,alertMarker:ae,spotSign:oe,stunHalo:de}}createRollerNode(){let e=new R,t=new R;t.position.y=.44;let n=new U({color:2503224}),r=new z({color:8702998}),i=new z({color:0xa3e635,transparent:!0,opacity:.32,wireframe:!0}),a=new B(new Zi(.26,0),r),o=new B(new Xi(.42,0),i),s=new B(new ta(.43,.055,6,12),n);s.rotation.y=Math.PI*.5;let c=new B(new ta(.43,.045,6,12),n);t.add(a,o,s,c),e.add(t);let l=new R;l.position.set(0,1.15,0);let u=new B(new Qi(.76,.14),new z({color:0xd9f99d,side:2})),d=new B(new Qi(.7,.1),new z({color:1120295,side:2}));d.position.z=.005;let f=new B(new Qi(.66,.075),new z({color:0xa3e635,side:2}));return f.position.z=.012,l.add(u,d,f),e.add(l),{kind:`roller`,group:e,spinner:t,shellMat:n,coreMat:r,hpBarFill:f}}createWorldWarhammer(){let e=new R,t=new U({color:4533017}),n=new U({color:9741240}),r=new U({color:3359061}),i=new R;i.rotation.z=Math.PI*.5;let a=new B(new H(.038,.038,1.65,8),t),o=new B(new V(.24,.26,.38),n);o.position.set(0,.68,-.1);let s=new B(new qi(.085,.36,4),r);return s.rotation.x=Math.PI*.5,s.position.set(0,.68,.24),i.add(a,o,s),e.add(i),e}createPropMesh(e){let t=new R;if(e.id.startsWith(`microscope-`)){let e=new U({color:0xe2e8f0}),n=new U({color:1976635}),r=new U({color:0xd4a437}),i=new z({color:3718648}),a=new B(new V(.44,.09,.48),n);a.position.y=-.295;let o=new B(new V(.11,.44,.13),e);o.position.set(0,-.04,.14);let s=new B(new V(.32,.05,.32),n);s.position.set(0,-.08,-.03);let c=new B(new V(.13,.11,.26),e);c.position.set(0,.18,.03);let l=new B(new H(.052,.064,.34,8),n);l.rotation.x=.42,l.position.set(0,.24,-.06);let u=new B(new H(.044,.036,.11,7),r);u.position.set(0,.06,-.05);let d=new B(new H(.055,.055,.05,8),i);return d.position.set(0,-.22,-.04),t.add(a,o,s,c,l,u,d),t}if(e.id.startsWith(`pot-`)){let e=new U({color:9741240}),n=new U({color:0xe2e8f0}),r=new U({color:1976635}),i=new B(new H(.3,.27,.4,10),e);i.position.y=-.08;let a=new B(new H(.31,.32,.07,10),n);a.position.y=.15;let o=new B(new V(.11,.07,.07),r);o.position.y=.22;for(let e of[-1,1]){let n=new B(new V(.1,.07,.13),r);n.position.set(e*.33,.04,0),t.add(n)}return t.add(i,a,o),t}if(e.id.startsWith(`jar-`)){let n=new U({color:1976635}),r=new z({color:8246268,transparent:!0,opacity:.42}),i=new z({color:e.colorVariant%2==0?4906624:0xf472b6}),a=new B(new H(.24,.26,.1,10),n);a.position.y=-.31;let o=new B(new H(.22,.24,.11,10),n);o.position.y=.3;let s=new B(new H(.22,.22,.52,10),r),c=new B(new Zi(.13,0),i);return t.add(a,o,s,c),t}if(e.id.startsWith(`cryocan-`)){let e=new U({color:165063}),n=new z({color:0xbae6fd}),r=new U({color:3359061}),i=new B(new H(.3,.32,.88,10),e);i.position.y=-.08;let a=new B(new ea(.3,10,6),e);a.position.y=.34;let o=new B(new H(.315,.315,.12,10),n);o.position.y=.08;let s=new B(new H(.08,.08,.18,8),r);return s.position.y=.56,t.add(i,a,o,s),t}if(e.id.startsWith(`battery-`)){let e=new U({color:2565930}),n=new z({color:0xf97316}),r=new U({color:0xeab308}),i=new B(new V(.84,.86,.84),e),a=new B(new V(.88,.24,.88),n),o=new B(new V(.76,.1,.76),r);return o.position.y=.44,t.add(i,a,o),t}if(e.kind===`crate`){let n=new U({color:0xb2824b}),r=new U({color:6044187}),i=new B(new V(e.width*.94,e.height*.94,e.depth*.94),n),a=new B(new V(e.width,.12,e.depth),r);a.position.y=e.height*.5-.06;let o=new B(new V(e.width,.12,e.depth),r);o.position.y=-e.height*.5+.06,t.add(i,a,o)}else{let n=Math.min(e.width,e.depth)*.48,r=new U({color:e.colorVariant%2==0?0xa63a32:3890042}),i=new U({color:3094338}),a=new B(new H(n,n,e.height,8),r),o=new H(n*1.04,n*1.04,.08,8),s=new B(o,i);s.position.y=-e.height*.2;let c=new B(o,i);c.position.y=e.height*.22,t.add(a,s,c)}return t}},Ul=class{hitstopTimer=0;shakeIntensity=0;fovPunch=0;yawKick=0;pitchKick=0;rollKick=0;hitmarkerTimer=0;triggerHitstop(e){this.hitstopTimer=Math.max(this.hitstopTimer,e)}addShake(e){this.shakeIntensity=Math.min(.7,this.shakeIntensity+e)}addFovPunch(e){this.fovPunch=Math.max(-6,Math.min(16,this.fovPunch+e))}addKick(e,t,n=0){this.pitchKick+=e,this.rollKick+=t,this.yawKick+=n}triggerHitmarker(e=.14){this.hitmarkerTimer=Math.max(this.hitmarkerTimer,e)}get isHitmarkerActive(){return this.hitmarkerTimer>0}tickHitstop(e){return this.hitmarkerTimer>0&&(this.hitmarkerTimer=Math.max(0,this.hitmarkerTimer-e)),this.hitstopTimer>0&&(this.hitstopTimer=Math.max(0,this.hitstopTimer-e),!0)}update(e){let t=Math.max(0,1-11*e);this.shakeIntensity*=Math.max(0,1-13*e),this.fovPunch*=t,this.yawKick*=t,this.pitchKick*=t,this.rollKick*=t,this.shakeIntensity<.002&&(this.shakeIntensity=0),Math.abs(this.fovPunch)<.02&&(this.fovPunch=0),Math.abs(this.yawKick)<5e-4&&(this.yawKick=0)}sampleCameraOffset(){let e=this.shakeIntensity;return{x:(Math.random()*2-1)*e*.24,y:(Math.random()*2-1)*e*.2,yaw:this.yawKick,pitch:this.pitchKick+(Math.random()*2-1)*e*.045,roll:this.rollKick+(Math.random()*2-1)*e*.06,fov:this.fovPunch}}},Wl=class{resolveExecutionContext(e,t,n){let r=n.findWallNormal(t.x,t.z,0,1.95),i=n.getNearbyTags(t.x,t.z,1.85);if(r&&(i.includes(`wall`)||i.includes(`pillar`)||i.includes(`shelf`))){let n=t.x-e.x,i=t.z-e.z,a=Math.hypot(n,i)||1,o=n/a,s=-(i/a),c=o,l=-r.nx,u=-r.nz,d=l*s+u*c,f=-1;return f=Math.abs(d)<.28?d>=0?1:-1:d>0?1:-1,{type:`WALL`,wallNormal:r,wallSide:f}}if(i.includes(`table`)||i.includes(`bench`)||i.includes(`barricade`))return{type:`TABLE`,wallNormal:null,wallSide:0};let a=e.x-t.x,o=e.z-t.z,s=Math.hypot(a,o);if(s>.001){let e=-Math.sin(t.facingYaw),n=-Math.cos(t.facingYaw);if(a/s*e+o/s*n<-.22)return{type:`BACK`,wallNormal:null,wallSide:0}}let c=e.y+e.eyeHeight,l=Math.max(-1.2,Math.min(1.2,e.pitch)),u=c+Math.tan(l)*Math.max(.8,s);return e.state===`SLIDE`||u<=.72?{type:`LEG`,wallNormal:null,wallSide:0}:u>=1.28?{type:`HEAD`,wallNormal:null,wallSide:0}:{type:`FRONT`,wallNormal:null,wallSide:0}}resolveExecution(e,t,n){return this.resolveExecutionContext(e,t,n).type}};function Gl(e,t,n,r,i,a){let o=i-n,s=a-r,c=o*o+s*s;if(c<1e-6){let i=e-n,a=t-r;return i*i+a*a}let l=Math.max(0,Math.min(1,((e-n)*o+(t-r)*s)/c)),u=n+l*o,d=r+l*s,f=e-u,p=t-d;return f*f+p*p}var Kl=class{state=`IDLE`;weaponId=`warhammer`;x=0;y=0;z=0;vx=0;vy=0;vz=0;spinAngle=0;hoverTimer=0;overloadFlash=0;travelDist=0;hitEnemyIds=new Set;get isActive(){return this.state!==`IDLE`}throwWeapon(e,t,n,r,i,a,o){return this.state===`IDLE`&&(this.weaponId=e,this.state=`OUTBOUND`,this.x=t+i*.9,this.y=Math.max(.85,n-.1+a*.5),this.z=r+o*.9,this.vx=i*Ll.outboundSpeed,this.vy=a*Ll.outboundSpeed,this.vz=o*Ll.outboundSpeed,this.travelDist=0,this.hoverTimer=Ll.hoverDuration,this.spinAngle=0,this.overloadFlash=0,this.hitEnemyIds.clear(),!0)}recall(){(this.state===`OUTBOUND`||this.state===`HOVER`)&&(this.state=`RETURNING`,this.hitEnemyIds.clear())}onSpellComboHit(e=.28){this.overloadFlash=1,this.state===`HOVER`&&(this.hoverTimer=Math.min(1.5,this.hoverTimer+e))}checkBoltIntersection(e,t,n){return this.isActive?Math.hypot(e-this.x,t-this.y,n-this.z)<=Ll.magicHitRadius:!1}isTargetedByRay(e,t,n,r,i,a,o){if(!this.isActive)return!1;let s=this.x-e,c=this.y-t,l=this.z-n,u=s*r+c*i+l*a;if(u<.5||u>o)return!1;let d=e+r*u,f=t+i*u,p=n+a*u;return Math.hypot(this.x-d,this.y-f,this.z-p)<=Ll.magicHitRadius*1.25}update(e,t,n,r,i,a,o,s){if(this.overloadFlash>0&&(this.overloadFlash=Math.max(0,this.overloadFlash-e*2.8)),this.state!==`IDLE`){if(this.spinAngle+=e*19,this.state===`OUTBOUND`){let r=this.x,i=this.z,a=this.vx*e,c=this.vy*e,l=this.vz*e;if(this.x+=a,this.y=Math.max(.85,this.y+c),this.z+=l,this.travelDist+=Math.hypot(a,c,l),this.checkSegmentCollisions(r,i,n,!1,o),t.intersectsSolidPoint(this.x,this.y,this.z,.42)){let e=Math.hypot(this.vx,this.vz)||1;this.x-=this.vx/e*.65,this.z-=this.vz/e*.65,this.state=`HOVER`,this.hoverTimer=Ll.hoverDuration,s()}else this.travelDist>=Ll.maxRange&&(this.state=`HOVER`,this.hoverTimer=Ll.hoverDuration)}else if(this.state===`HOVER`)this.hoverTimer-=e,this.hoverTimer<=0&&(this.state=`RETURNING`,this.hitEnemyIds.clear());else if(this.state===`RETURNING`){let t=this.x,s=this.z,c=r-this.x,l=i-this.y,u=a-this.z,d=Math.hypot(c,l,u),f=Ll.returnSpeed*e;if(d<=Math.max(1.2,f)){this.x=r,this.y=i,this.z=a,this.checkSegmentCollisions(t,s,n,!0,o),this.state=`IDLE`;return}let p=c/d,m=l/d,h=u/d;this.vx=p*Ll.returnSpeed,this.vy=m*Ll.returnSpeed,this.vz=h*Ll.returnSpeed,this.x+=this.vx*e,this.y=Math.max(.85,this.y+this.vy*e),this.z+=this.vz*e,this.checkSegmentCollisions(t,s,n,!0,o)}}}checkSegmentCollisions(e,t,n,r,i){let a=Math.hypot(this.vx,this.vz)||1,o=this.vx/a,s=this.vz/a;for(let a of n){if(!a.isAlive||this.hitEnemyIds.has(a.id))continue;let n=a.radius+Ll.enemyHitRadius;Gl(a.x,a.z,e,t,this.x,this.z)<=n*n&&this.y>=a.y-.35&&this.y<=a.y+a.height+.75&&(this.hitEnemyIds.add(a.id),i(a,o,s,r))}}},ql=`small_courtyard`,Jl=`中庭實驗場`,Yl=`隨機路線`,Xl=38,Zl=54,Ql=-27,$l=1,eu=!1,tu=`random`,nu=0,ru=new Set,iu=document.getElementById(`game-root`),au=document.getElementById(`low-hp-vignette`),ou=document.getElementById(`damage-flash`),su=document.getElementById(`gore-flash`),cu=document.getElementById(`overlay`),lu=document.getElementById(`resume-btn`),uu=document.getElementById(`pause-hub-btn`),du=document.getElementById(`summary-modal`),fu=document.getElementById(`summary-stats`),pu=document.getElementById(`return-hub-btn`),mu=document.getElementById(`restart-btn`),hu=document.getElementById(`armory-modal`),gu=document.getElementById(`pick-warhammer`),_u=document.getElementById(`pick-axe`),vu=document.getElementById(`pick-bolts`),yu=document.getElementById(`pick-lightning`),bu=document.getElementById(`close-armory-btn`),xu=document.getElementById(`bar-modal`),Su=document.getElementById(`bar-gold-readout`),Cu=document.getElementById(`upgrade-list`),wu=document.getElementById(`close-bar-btn`),Tu=document.getElementById(`gate-modal`),Eu=document.getElementById(`gate-room-list`),Du=document.getElementById(`deploy-random-run-btn`),Ou=document.getElementById(`close-gate-btn`),ku=document.getElementById(`debug-panel`),Au=document.getElementById(`hp-fill`),ju=document.getElementById(`hp-trail`),Mu=document.getElementById(`hp-text`),Nu=document.getElementById(`hp-crest`),Pu=document.getElementById(`gold-panel`),Fu=document.getElementById(`streak-panel`),Iu=document.getElementById(`hitmarker`),Lu=document.getElementById(`charge-wrap`),Ru=document.getElementById(`charge-fill`),zu=document.getElementById(`kill-banner`),Bu=document.getElementById(`context-badge`),Vu=document.getElementById(`loadout-bar`),Hu=document.getElementById(`volt-bar-wrap`),Uu=document.getElementById(`volt-label`),Wu=document.getElementById(`volt-value`),Gu=document.getElementById(`volt-fill`),Ku=document.getElementById(`pause-skills-btn`),qu=document.getElementById(`bar-open-skills-btn`),Ju=document.getElementById(`skills-modal`),Yu=document.getElementById(`skills-subtitle`),Xu=document.getElementById(`skills-gold-badge`),Zu=document.getElementById(`bolts-tree-grid`),Qu=document.getElementById(`volt-tree-grid`),$u=document.getElementById(`skill-summary-strip`),ed=document.getElementById(`close-skills-btn`),td=document.getElementById(`toggle-creative-btn`),nd=document.getElementById(`creative-max-btn`),rd=document.getElementById(`creative-reset-btn`),id=document.getElementById(`creative-energy-btn`),ad=document.getElementById(`creative-god-btn`),od=document.getElementById(`creative-gold-btn`),sd=document.getElementById(`range-modal`),cd=document.getElementById(`range-lv-1`),ld=document.getElementById(`range-lv-2`),ud=document.getElementById(`range-lv-3`),dd=document.getElementById(`range-mode-dummy`),fd=document.getElementById(`range-mode-live`),pd=document.getElementById(`range-squad-std`),md=document.getElementById(`range-squad-elite`),hd=document.getElementById(`range-squad-full`),gd=document.getElementById(`range-respawn-btn`),_d=document.getElementById(`close-range-btn`),vd=document.getElementById(`summary-title`),yd=document.getElementById(`summary-subtitle`),bd=document.getElementById(`shield-bar-wrap`),xd=document.getElementById(`shield-fill`),Sd=document.getElementById(`shield-text`),Cd=document.getElementById(`boon-pills`),wd=document.getElementById(`field-card-badge`),Td=document.getElementById(`boon-modal`),Ed=document.getElementById(`boon-subtitle`),Dd=document.getElementById(`boon-grid`),Od=document.getElementById(`creative-card-btn`),kd=document.getElementById(`reset-save-btn`),Ad=new Al(iu),jd=new n,Md=new M(1.25),Nd=new jl(Ad.scene),Pd=new Nl(Ad.scene),Fd=new Vl(Ad.camera),K=new Hl(Ad.scene),Id=new r,q=new Kl,Ld=new s,J=new Ul,Rd=new Wl,Y=new N,X=new a;window.addEventListener(`pointerdown`,()=>Y.unlock()),window.addEventListener(`keydown`,()=>Y.unlock());var Z=[],zd=[],Bd=[],Vd=[],Hd=[],Ud=[],Wd=[],Gd=[],Kd=[],qd=new Map,Jd=0,Yd=new Set,Xd=[],Zd=`hub`,Qd=`none`,$d=`melee_roguelite_save_v1`,ef=0,tf={},nf=1,rf=0,af=0,of=0,sf=0,cf=0,lf=!1,uf=0,df=[],ff=null,pf=0,mf=0,hf=null,gf=D(),_f=!1,vf=!1,yf=!1,bf=1,xf=!0,Sf=`std`,Cf={meleeLv:0,hpLv:0,chargeLv:0,spellLv:0};function wf(){return 160+Cf.hpLv*35}function Tf(){return 1+Cf.meleeLv*.15}function Ef(){return 1+Cf.chargeLv*.18}function Df(){return A(gf,Cf.spellLv)}function Of(e){return tf[e]??0}function kf(e){let t=Math.max(1,Math.round(e*nf));return Pf+=t,t}function Af(){let e=Object.entries(tf).filter(([,e])=>(e??0)>0);if(e.length===0&&nf<=1.01){Cd.innerHTML=``;return}let t=[];for(let[n,r]of e){let e=c.find(e=>e.id===n);e&&t.push(`<span class="boon-pill" style="border-color:${e.accent};color:${e.accent}">${e.name}${(r??1)>1?` ×${r}`:``}</span>`)}nf>1.01&&t.push(`<span class="boon-pill" style="border-color:#fde047;color:#fde047">金幣收益 ×${nf.toFixed(1)}</span>`),Cd.innerHTML=t.join(``)}function jf(){for(let e of Object.keys(tf))delete tf[e];nf=1,af=0,rf=0,of=0,sf=0,ff=null,pf=0,hf=null,cf=0,lf=!1,Af()}function Mf(){try{let e={gold:Pf,upgrades:Cf,skillLevels:gf,currentWeaponId:Jf,activeSpell:pp,bestStageCleared:ef};localStorage.setItem($d,JSON.stringify(e))}catch{}}function Nf(){try{let e=localStorage.getItem($d);if(!e)return;let t=JSON.parse(e);if(typeof t.gold==`number`&&Number.isFinite(t.gold)&&(Pf=Math.max(0,Math.round(t.gold))),t.upgrades&&(Cf.meleeLv=Math.max(0,Math.min(5,t.upgrades.meleeLv??0)),Cf.hpLv=Math.max(0,Math.min(5,t.upgrades.hpLv??0)),Cf.chargeLv=Math.max(0,Math.min(4,t.upgrades.chargeLv??0)),Cf.spellLv=Math.max(0,Math.min(5,t.upgrades.spellLv??0))),t.skillLevels)for(let e of E){let n=t.skillLevels[e.id];typeof n==`number`&&(gf[e.id]=Math.max(0,Math.min(e.maxLevel,n)))}(t.currentWeaponId===`warhammer`||t.currentWeaponId===`axe`)&&(Jf=t.currentWeaponId),(t.activeSpell===`snap_bolts`||t.activeSpell===`chain_lightning`)&&(pp=t.activeSpell),typeof t.bestStageCleared==`number`&&(ef=Math.max(0,t.bestStageCleared)),Ff=wf(),yp=Df().voltMaxEnergy}catch{}}var Pf=60,Ff=wf(),If=0,Lf=0,Rf=0,zf=!1,Bf={kills:0,executions:0,counters:0,spellCombos:0,aoeSlams:0,damageDealt:0,streak:0,maxStreak:0},Vf=!1,Hf=1,Uf=!1,Wf=0,Gf=!1,Kf=0,qf=!0,Jf=`warhammer`,Yf=`IDLE`,Xf=`light`,Zf=`SWEEP_R2L`,Qf=0,$f=0,ep=0,tp=0,np=.5,rp=.6,ip=!1,ap=0,op=0,sp=!1,cp=0,lp=!1,up=new Set,dp=0,fp=0,pp=`snap_bolts`,mp=Fl.map(()=>!1),hp=0,gp=0,_p=0,vp=0,yp=100,bp=0,xp=!1,Sp=0,Cp=!1,wp=0,Tp=0,Ep=0,Q=null,Dp=0;function Op(e){switch(e.split(`-`)[0]){case`microscope`:return`顯微鏡`;case`pot`:return`不鏽鋼湯鍋`;case`jar`:return`標本瓶`;case`cryocan`:return`液氮鋼瓶`;case`battery`:return`高壓電池桶`;case`barrel`:return`鐵桶`;default:return`補給箱`}}function kp(){let e=0;for(let t of mp)t&&e++;return e}function Ap(){let e=Df().boltMaxSlots;for(let t=e;t<mp.length;t++)mp[t]=!1}function jp(){Zd===`hub`?Md.rebuild(jd,78,30,.55):Md.rebuild(jd,Xl,Zl,.55);for(let e of Z)e.invalidatePath()}function $(e,t=1.2){zu.textContent=e,zu.style.display=`block`,Dp=t}function Mp(e,t,n,r=0xfbbf24){let i=[];for(let e=0;e<12;e++){let e=Math.random()*Math.PI*2,t=(Math.random()-.15)*1.1,n=.65+Math.random()*.75;i.push([Math.cos(e)*n,t*n,Math.sin(e)*n])}Wd.push({x:e,y:t,z:n,age:0,duration:.28,dirs:i,color:r})}function Np(e,t){let n=Math.cos(t);return{fx:-Math.sin(e)*n,fy:Math.sin(t),fz:-Math.cos(e)*n}}function Pp(){Yf=`IDLE`,sp=!1,op=0,cp=0,ap=0,Q=null,xp=!1,Sp=0,Cp=!1,q.state=`IDLE`,Bd.length=0,Vd.length=0,Hd.length=0,Ud.length=0,Wd.length=0,Gd.length=0,Kd.length=0,qd.clear(),Yd.clear(),Xd.length=0,hf=null}function Fp(){Zd=`hub`,zf=!1,Rp(),du.classList.add(`hidden`),uu.classList.add(`hidden`),Pp(),Nd.clear(),Id.clear(jd),K.clearDebris(),Z.length=0,zd.length=0,Ld.reset(),Ad.setEnvironment(`hub`),Pd.build(jd),X.x=Ml.spawnX,X.y=0,X.z=Ml.spawnZ,X.vx=0,X.vy=0,X.vz=0,X.yaw=0,X.pitch=0,Ff=Math.max(Ff,wf()),Vf=!1,Hf=1,Uf=!1,Wf=0,Pd.updatePodDoor(1),Pd.updateMissionGate(0,!1),jf(),yp=Df().voltMaxEnergy,jp(),Ip(),$(`整備室｜西側靶場  [K] 技能樹  [F] 抓物`,1.8)}function Ip(){if(Zd!==`hub`)return;let e=bf===1?1:bf===2?7:13;Ld.reset(),Ld.setVents([],26,17,e),Z.length=0,df.length=0,df.push({id:`range-card-${Date.now()}`,cardId:d[Math.floor(Math.random()*d.length)],x:-22.5,y:3.55,z:2.7,collected:!1}),mf=0;let t=bf===1?1:bf===2?1.65:2.6,n=Sf===`elite`?[{id:`range-elite-0`,archetype:`elite`,x:-30.5,z:2.5,variant:`standard`,tool:`mutant_blades`}]:Sf===`full`?[{id:`range-shield-0`,archetype:`grunt`,x:-26.5,z:2.5,variant:`shield`,tool:`baton`},{id:`range-stalker-1`,archetype:`grunt`,x:-28,z:-2.4,variant:`standard`,tool:`claws`},{id:`range-stalker-2`,archetype:`grunt`,x:-28,z:7.4,variant:`standard`,tool:`claws`},{id:`range-harv-3`,archetype:`grunt`,x:-30.5,z:.4,variant:`standard`,tool:`saw`},{id:`range-crusher-4`,archetype:`grunt`,x:-31.2,z:5.2,variant:`standard`,tool:`lance`},{id:`range-elite-5`,archetype:`elite`,x:-34,z:2.5,variant:`standard`,tool:`mutant_blades`}]:[{id:`range-shield-0`,archetype:`grunt`,x:-27.2,z:4.4,variant:`shield`,tool:`baton`},{id:`range-harv-1`,archetype:`grunt`,x:-28.5,z:.2,variant:`standard`,tool:`saw`},{id:`range-stalker-2`,archetype:`grunt`,x:-30.5,z:-2.5,variant:`standard`,tool:`claws`},{id:`range-crusher-3`,archetype:`grunt`,x:-30.5,z:7,variant:`standard`,tool:`lance`}];for(let r of n){let n=new o(r.id,r.archetype,r.x,r.z,-Math.PI*.5,0,r.variant,r.tool,t,e);n.autoRespawn=!0,n.isDummy=xf,n.rangeConfinedMaxX=-12.4,xf&&(n.isAlerted=!0,n.state=`MOVE`),Z.push(n)}}function Lp(e,t=1){Zd=`arena`,zf=!1,Rp(),du.classList.add(`hidden`),uu.classList.remove(`hidden`),Pp(),Pd.clear(),K.clearDebris(),Ld.reset(),Z.length=0,$l=t,t===1&&(ru.clear(),jf());let n=e??h(t,ru);ru.add(n);let r=T(n,jd,Id,t,Date.now()^t*7919);ql=r.id,Jl=r.name,Yl=r.variantLabel,Xl=r.width,Zl=r.depth,Ql=r.doorZ,eu=!1,lf=!1,cf=0,df.length=0,df.push(...r.fieldCardSpawns),zd.length=0,zd.push(...r.corpses),Ld.setVents(r.vents,r.width,r.depth,t),Z.push(...r.enemies),Ad.applyLighting(r.lighting),Nd.buildFromWorld(jd,r.width,r.depth,r.wallHeight,{x:0,z:r.doorZ,width:r.doorWidth,height:r.doorHeight},r.vents,r.visualMeta.hasGlassDome,r.visualMeta),Gf=!1,Kf=0,qf=!0,Nd.updateDoorAnimation(0,!1),X.x=r.playerSpawnX,X.y=0,X.z=r.playerSpawnZ,X.vx=0,X.vy=0,X.vz=0,X.yaw=0,X.pitch=0,Ff<=0&&(Ff=wf()),jp(),yp=Df().voltMaxEnergy,rf=af;let i=m(t),a=i.isRoundClimax?`【小關底】`:``;$(`第 ${i.round} 輪・第 ${i.roomInRound}/5 房 ${a}｜${r.name}（${r.variantLabel}）`,2.4)}function Rp(){Qd=`none`,hu.classList.add(`hidden`),xu.classList.add(`hidden`),Tu.classList.add(`hidden`),Ju.classList.add(`hidden`),sd.classList.add(`hidden`),Td.classList.add(`hidden`)}function zp(e){if(e.id===`refuse_boon`){let e=kf(110);nf=Math.round((nf+.3)*10)/10,Ff=Math.min(wf()+30,Ff+30),$(`空無一物｜+${e}G  +30HP  倍率 ×${nf.toFixed(1)}`,1.8)}else tf[e.id]=(tf[e.id]??0)+1,e.id===`regen_aegis`&&(af+=45,rf=af),$(`詞條：${e.name}`,1.4);Af(),Mf(),Y.playChargeReady(),Rp(),rm.requestLock()}function Bp(){Rp(),Qd=`boon`,lf=!0;let e=f(tf);Ed.textContent=`第 ${$l} / 15 關清空`,Dd.innerHTML=``,e.forEach((e,t)=>{let n=tf[e.id]??0,r=document.createElement(`button`);r.className=`boon-card${e.isRefuseOption?` refuse`:``}`,r.style.borderColor=e.accent,r.style.animationDelay=`${60+t*75}ms`,r.innerHTML=`
      <span class="boon-card-tag" style="color:${e.accent}">${e.tag}</span>
      <div class="boon-card-emblem" style="color:${e.accent}">${e.iconSvg}</div>
      <div class="boon-card-title" style="color:${e.accent}">${e.name}${n>0?`<span class="boon-card-stack">×${n}</span>`:``}</div>
      <div class="boon-card-desc">${e.desc}</div>
    `,r.addEventListener(`click`,()=>{Y.unlock(),zp(e)}),Dd.appendChild(r)}),Td.classList.remove(`hidden`),cu.classList.add(`hidden`),document.pointerLockElement&&document.exitPointerLock()}function Vp(e,t){e.innerHTML=``;for(let n of t){let t=gf[n.id],r=_f||O(n,gf),i=t>=n.maxLevel,a=k(n,t),o=r&&!i&&(_f||Pf>=a),s=document.createElement(`div`);s.className=`skill-node-card tier-${n.tier}${i?` maxed`:t>0?` learned`:``}${r?``:` locked`}`;let c=document.createElement(`div`);c.className=`skill-node-info`;let l=t===0?n.descByLevel[1]:i?n.descByLevel[t]:`${n.descByLevel[t]} → ${n.descByLevel[t+1]}`;c.innerHTML=`
      <div class="skill-node-top">
        <span class="skill-node-name">${n.name}</span>
        <span class="skill-node-tag">${n.shortTag}</span>
        <span class="skill-node-tag">Lv.${t}/${n.maxLevel}</span>
      </div>
      <div class="skill-node-desc">${l}</div>
    `;let u=document.createElement(`div`);if(u.className=`skill-node-actions`,_f){let e=document.createElement(`button`);e.className=`node-btn`,e.textContent=`-`,e.disabled=t<=0,e.addEventListener(`click`,()=>{Y.unlock(),gf[n.id]=Math.max(0,gf[n.id]-1),Ap(),yp=Math.min(yp,Df().voltMaxEnergy),Y.playSnap(),Hp()});let r=document.createElement(`button`);r.className=`node-btn`,r.textContent=`+`,r.disabled=i,r.addEventListener(`click`,()=>{Y.unlock(),gf[n.id]=Math.min(n.maxLevel,gf[n.id]+1),Ap(),yp=Df().voltMaxEnergy,Y.playChargeReady(),Hp()}),u.append(e,r)}else{let e=document.createElement(`button`);e.className=`node-btn`,e.textContent=i?`已滿級`:r?`${a}G 升級`:`未解鎖`,e.disabled=!o,e.addEventListener(`click`,()=>{Y.unlock(),o&&(Pf-=a,gf[n.id]++,Ap(),yp=Df().voltMaxEnergy,Y.playChargeReady(),Mf(),Hp(),$(`${n.name} 升至 Lv.${gf[n.id]}`,1.2))}),u.appendChild(e)}s.append(c,u),e.appendChild(s)}}function Hp(){Xu.textContent=_f?`創造模式`:`${Pf} G`,Yu.textContent=_f?`自由調節等級`:``,td.textContent=_f?`創造模式：開`:`創造模式：關`,td.classList.toggle(`active`,_f),id.textContent=vf?`無限電能：開`:`無限電能：關`,id.classList.toggle(`active`,vf),ad.textContent=yf?`無敵：開`:`無敵：關`,ad.classList.toggle(`active`,yf);for(let e of[nd,rd,id,ad,od,Od])e.classList.toggle(`hidden`,!_f);Vp(Zu,E.filter(e=>e.branch===`bolts`)),Vp(Qu,E.filter(e=>e.branch===`lightning`));let e=Df(),t=Math.round(Rl.snap_bolts.boltDamage*e.boltDamageMult);$u.textContent=`蜉蝣遺物：${e.boltMaxSlots}發 · ${t}傷 · 毒${e.poisonDpsPerStack>0?`${e.poisonDpsPerStack}/s`:`0`} · 緩${Math.round(e.slowFactor*100)}% · 雙星Lv.${e.geminiStarTier}
雷霆擊：電能 ${e.voltMaxEnergy} (${Math.round(e.voltRegenPerSec)}/s) · 跳電 ${e.voltTapMaxTargets}隻 · 硬控 ${1+e.voltBeamExtraTargets}隻`}function Up(){Rp(),Qd=`skills`,Hp(),Ju.classList.remove(`hidden`),cu.classList.add(`hidden`),document.pointerLockElement&&document.exitPointerLock()}function Wp(){cd.classList.toggle(`selected`,bf===1),ld.classList.toggle(`selected`,bf===2),ud.classList.toggle(`selected`,bf===3),dd.classList.toggle(`selected`,xf),fd.classList.toggle(`selected`,!xf),pd.classList.toggle(`selected`,Sf===`std`),md.classList.toggle(`selected`,Sf===`elite`),hd.classList.toggle(`selected`,Sf===`full`)}function Gp(){Rp(),Qd=`range`,Wp(),sd.classList.remove(`hidden`),cu.classList.add(`hidden`),document.pointerLockElement&&document.exitPointerLock()}function Kp(){Qd=`gate`,Eu.innerHTML=``;for(let e of p){let t=document.createElement(`button`);t.className=`choice-card${tu===e.id?` selected`:``}`,t.innerHTML=`
      <div class="choice-name"><span class="room-tier-badge ${e.sizeTier}">${e.sizeTier.toUpperCase()}</span>${e.name}</div>
      <div class="choice-desc">${e.subtitle}</div>
    `,t.addEventListener(`click`,()=>{Y.unlock(),tu=e.id,Uf=!0,Y.playChargeReady(),Rp(),rm.requestLock(),$(`大門已鎖定：${e.name}，直接走過去即可出擊`,1.8)}),Eu.appendChild(t)}Tu.classList.remove(`hidden`),cu.classList.add(`hidden`),document.pointerLockElement&&document.exitPointerLock()}function qp(){gu.classList.toggle(`selected`,Jf===`warhammer`),_u.classList.toggle(`selected`,Jf===`axe`),vu.classList.toggle(`selected`,pp===`snap_bolts`),yu.classList.toggle(`selected`,pp===`chain_lightning`)}function Jp(){Qd=`armory`,qp(),hu.classList.remove(`hidden`),cu.classList.add(`hidden`),document.pointerLockElement&&document.exitPointerLock()}function Yp(){Su.textContent=`${Pf} G`;let e=[{key:`meleeLv`,name:`重擊`,desc:`近戰傷害 +15%（目前 +${Cf.meleeLv*15}%）`,iconSvg:`<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.4"><line x1="16" y1="52" x2="42" y2="20" stroke-width="3"/><polygon points="28,12 52,24 46,35 22,23" fill="currentColor" fill-opacity="0.22"/></svg>`,maxLv:5,baseCost:40,stepCost:30},{key:`hpLv`,name:`體質`,desc:`生命上限 +35（目前 ${wf()} HP）`,iconSvg:`<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.4"><polygon points="32,8 54,28 32,56 10,28" fill="currentColor" fill-opacity="0.2"/><line x1="32" y1="22" x2="32" y2="42" stroke-width="3"/><line x1="22" y1="32" x2="42" y2="32" stroke-width="3"/></svg>`,maxLv:5,baseCost:35,stepCost:25,onBuy:()=>{Ff=Math.max(Ff+35,wf())}},{key:`chargeLv`,name:`蓄力`,desc:`蓄力速度 +18%（目前 +${Cf.chargeLv*18}%）`,iconSvg:`<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="32" cy="32" r="20" stroke-dasharray="6 4"/><polyline points="24,36 32,18 40,36" stroke-width="2.8"/><line x1="32" y1="18" x2="32" y2="46" stroke-width="2.6"/></svg>`,maxLv:4,baseCost:40,stepCost:30},{key:`spellLv`,name:`遺物`,desc:`能力威力 +20%（目前 +${Cf.spellLv*20}%）`,iconSvg:`<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="32,8 39,25 56,32 39,39 32,56 25,39 8,32 25,25" fill="currentColor" fill-opacity="0.22"/><circle cx="32" cy="32" r="5" fill="currentColor"/></svg>`,maxLv:5,baseCost:45,stepCost:30}];Cu.innerHTML=``;for(let t of e){let e=Cf[t.key],n=e>=t.maxLv,r=t.baseCost+e*t.stepCost,i=!n&&Pf>=r,a=document.createElement(`button`);a.className=`choice-card icon-card${i?``:` disabled`}`,a.innerHTML=`
      <div class="card-emblem gold-emblem">${t.iconSvg}</div>
      <div class="card-text">
        <div class="choice-name">${t.name} <span class="lv-badge">Lv.${e}/${t.maxLv}</span></div>
        <div class="choice-desc">${t.desc}</div>
        <div class="choice-cost">${n?`MAX`:`${r} G`}</div>
      </div>
    `,a.addEventListener(`click`,()=>{Y.unlock(),i&&(Pf-=r,Cf[t.key]++,t.onBuy?.(),Y.playChargeReady(),Mf(),Yp(),$(`${t.name} 升至 Lv.${Cf[t.key]}`,1.2))}),Cu.appendChild(a)}}function Xp(){Qd=`bar`,Yp(),xu.classList.remove(`hidden`),cu.classList.add(`hidden`),document.pointerLockElement&&document.exitPointerLock()}function Zp(){let e=null,t=1/0;for(let n of Pd.stations){let r=Math.hypot(X.x-n.x,X.z-n.z);r<=n.radius&&r<t&&(t=r,e=n)}return e}function Qp(){if(Q)return;let e=i.radius;for(let t=0;t<2;t++)for(let t of Z){if(!t.isAlive||X.y>=t.y+t.height-.35)continue;let n=X.x-t.x,r=X.z-t.z,i=e+t.radius+.04,a=n*n+r*r;if(a>=i*i)continue;let o=0,s=1,c=Math.sqrt(a);c>1e-5?(o=n/c,s=r/c):c=0;let l=i-c,u=t.archetype===`roller`?.38:.7,d=1-u;X.x+=o*l*u,X.z+=s*l*u,t.x-=o*l*d,t.z-=s*l*d;let f=X.vx*o+X.vz*s;f<0&&(X.vx-=f*o,X.vz-=f*s);let p=jd.resolveCircle(t.x,t.z,Math.max(0,t.y),t.radius,t.vx,t.vz);t.x=p.x,t.z=p.z}for(let e=0;e<Z.length;e++){let t=Z[e];if(t.isAlive&&!t.isBeingExecuted)for(let n=e+1;n<Z.length;n++){let r=Z[n];if(!r.isAlive||r.isBeingExecuted||Math.abs(t.y-r.y)>1.2)continue;let i=t.x-r.x,a=t.z-r.z,o=t.radius+r.radius+.14,s=i*i+a*a;if(s>=o*o)continue;let c=Math.sqrt(s),l=c>1e-4?i/c:e%2==0?1:-1,u=c>1e-4?a/c:0,d=(o-c)*.42;t.x+=l*d,t.z+=u*d,r.x-=l*d,r.z-=u*d;let f=jd.resolveCircle(t.x,t.z,Math.max(0,t.y),t.radius,0,0);t.x=t.rangeConfinedMaxX===null?f.x:Math.min(t.rangeConfinedMaxX,f.x),t.z=f.z;let p=jd.resolveCircle(r.x,r.z,Math.max(0,r.y),r.radius,0,0);r.x=r.rangeConfinedMaxX===null?p.x:Math.min(r.rangeConfinedMaxX,p.x),r.z=p.z}}let t=jd.resolveCircle(X.x,X.z,X.y,e,X.vx,X.vz);X.x=t.x,X.z=t.z,X.vx=t.vx,X.vz=t.vz}function $p(e,t,n,r,i=`NORMAL`){kf(r),Bf.kills++,Bf.streak++,Bf.streak>Bf.maxStreak&&(Bf.maxStreak=Bf.streak),K.spawnDeathShatter(e,t,n,i)}function em(e=!1){zf=!0,document.pointerLockElement&&document.exitPointerLock(),cu.classList.add(`hidden`),du.classList.remove(`hidden`),Mf(),vd.textContent=e?`試煉通關`:`戰鬥結算`,yd.textContent=`最高紀錄：第 ${ef} 關`,fu.innerHTML=[[`擊殺`,String(Bf.kills)],[`處決`,String(Bf.executions)],[`反擊`,String(Bf.counters)],[`聯動`,String(Bf.spellCombos)],[`震地`,String(Bf.aoeSlams)],[`金幣`,`${Pf} G`]].map(([e,t])=>`<div class="stat-card"><div class="stat-label">${e}</div><div class="stat-value">${t}</div></div>`).join(``)}function tm(e,t,n){if(If>0||zf||yf||Q&&!Q.crowdAmbush)return;let r=Q?Math.max(4,Math.round(e*.6)):e;of=3.5;let i=r;if(rf>0){let e=Math.min(rf,i);if(rf=Math.max(0,rf-e),i-=e,i<=0){Y.playWallClank(),Lf=.25,If=.42,J.addShake(.14);return}}if(Ff=Math.max(0,Ff-i),If=Q?.72:.65,Lf=.92,J.addShake(Q?.3:.24),Y.playMeatHit(!1,.25),Q)$(`處決時遭到圍攻 (-${r} HP)`,.9);else{let e=X.x-t,r=X.z-n,i=Math.hypot(e,r)||1;X.vx+=e/i*5,X.vz+=r/i*5}if(Ff<=0){if(Zd===`hub`){Ff=wf(),$(`靶場演習保護：生命值已自動回滿`,1.3);return}Q?.target.clearExecutionFlags(),Q=null,em(!1)}}function nm(e){e.kind===`wall_cling`?(Mp(e.x,e.y,e.z,0xf97316),Y.playWallClank(),J.addShake(.1)):e.kind===`wall_kick`?(Mp(e.x,e.y,e.z,0xfef08a),Hd.push({x:e.x,y:e.y,z:e.z,maxRadius:2.6,age:0,duration:.28,color:0xef4444}),Y.playWhoosh(!0,1),J.addShake(.16),$(`變異體蹬牆飛撲！`,.95)):e.kind===`leap_launch`?(Hd.push({x:e.x,y:.08,z:e.z,maxRadius:2.2,age:0,duration:.25,color:8702998}),Y.playWhoosh(!0,.8)):e.kind===`leap_land`&&(Hd.push({x:e.x,y:.08,z:e.z,maxRadius:4,age:0,duration:.34,color:0xef4444},{x:e.x,y:.14,z:e.z,maxRadius:2.4,age:0,duration:.22,color:0xf97316}),Mp(e.x,.2,e.z,0xf97316),Y.playAoESlam(),J.addShake(.28))}Nf(),Fp();var rm=new t(Ad.webgl.domElement,e=>{!zf&&Qd===`none`&&cu.classList.toggle(`hidden`,e)});lu.addEventListener(`click`,()=>{Y.unlock(),rm.requestLock()}),uu.addEventListener(`click`,()=>{Y.unlock(),Fp(),rm.requestLock()}),pu.addEventListener(`click`,()=>{Y.unlock(),Ff=wf(),Fp(),rm.requestLock()}),mu.addEventListener(`click`,()=>{Y.unlock(),Ff=wf(),Lp(ql,1),rm.requestLock()}),gu.addEventListener(`click`,()=>{Jf=`warhammer`,Qf=0,Y.playChargeReady(),qp()}),_u.addEventListener(`click`,()=>{Jf=`axe`,Qf=0,Y.playChargeReady(),qp()}),vu.addEventListener(`click`,()=>{pp=`snap_bolts`,Y.playSnap(),qp()}),yu.addEventListener(`click`,()=>{pp=`chain_lightning`,Y.playLightning(!1),qp()}),bu.addEventListener(`click`,()=>{Rp(),rm.requestLock()}),wu.addEventListener(`click`,()=>{Rp(),rm.requestLock()}),Du.addEventListener(`click`,()=>{Y.unlock(),tu=`random`,Uf=!0,Y.playChargeReady(),Rp(),rm.requestLock(),$(`隨機房間推進已就緒，穿過北門出擊`,1.8)}),Ou.addEventListener(`click`,()=>{Rp(),rm.requestLock()}),Ku.addEventListener(`click`,()=>{Y.unlock(),Up()}),qu.addEventListener(`click`,()=>{Y.unlock(),Up()}),ed.addEventListener(`click`,()=>{Rp(),rm.requestLock()}),td.addEventListener(`click`,()=>{Y.unlock(),_f=!_f,_f||(vf=!1,yf=!1),Y.playChargeReady(),Hp()}),nd.addEventListener(`click`,()=>{Y.unlock();for(let e of E)gf[e.id]=e.maxLevel;Ap(),yp=Df().voltMaxEnergy,Y.playLightning(!0),Hp(),$(`創造模式：全部魔法技能已升至滿級`,1.4)}),rd.addEventListener(`click`,()=>{Y.unlock();for(let e of E)gf[e.id]=0;Ap(),yp=Math.min(yp,Df().voltMaxEnergy),Y.playSnap(),Hp()}),id.addEventListener(`click`,()=>{Y.unlock(),vf=!vf,vf&&(yp=Df().voltMaxEnergy),Hp()}),ad.addEventListener(`click`,()=>{Y.unlock(),yf=!yf,Hp()}),od.addEventListener(`click`,()=>{Y.unlock(),Pf+=500,Mf(),Y.playChargeReady(),Hp()}),Od.addEventListener(`click`,()=>{Y.unlock();let e=d[Math.floor(Math.random()*d.length)];e===`reaper_scythe`?(pf=u.reaper_scythe.duration,$(`創造模式：死神鐮刀變身啟動（14 秒）`,1.6)):(ff=e,$(`創造模式：獲得【${u[e].name}】按 G 施放`,1.6)),Y.playChargeReady(),Rp(),rm.requestLock()}),kd.addEventListener(`click`,()=>{localStorage.removeItem($d),Pf=60,Cf.meleeLv=0,Cf.hpLv=0,Cf.chargeLv=0,Cf.spellLv=0;for(let e of E)gf[e.id]=0;ef=0,Ff=wf(),jf(),Fp(),$(`存檔已重置回初始狀態`,1.6)}),cd.addEventListener(`click`,()=>{bf=1,Wp()}),ld.addEventListener(`click`,()=>{bf=2,Wp()}),ud.addEventListener(`click`,()=>{bf=3,Wp()}),dd.addEventListener(`click`,()=>{xf=!0,Wp()}),fd.addEventListener(`click`,()=>{xf=!1,Wp()}),pd.addEventListener(`click`,()=>{Sf=`std`,Wp()}),md.addEventListener(`click`,()=>{Sf=`elite`,Wp()}),hd.addEventListener(`click`,()=>{Sf=`full`,Wp()}),gd.addEventListener(`click`,()=>{Y.unlock(),Ip(),Y.playChargeReady(),Rp(),rm.requestLock(),$(`靶場已刷新：Lv.${bf}・${xf?`木樁測傷`:`實戰演練`}`,1.5)}),_d.addEventListener(`click`,()=>{Rp(),rm.requestLock()});function im(e,t=0){let n=Il[Jf],r=n[e];if(Xf=e,cp=t,e===`heavy`)Zf=`OVERHEAD_SLAM`,ap=r.aoeCooldown;else{let e=n.lightCombo;Zf=e[Qf%e.length],Qf=(Qf+1)%e.length,$f=1.25}ip=!1,up.clear();let i=Pl[Zf];e===`light`&&t>.05?am():(Yf=`WINDUP`,tp=r.windup,ep=r.windup,e===`light`?Jf===`warhammer`?(Zf===`FLIP_UPPERCUT`?J.addKick(-.045,-.04,-.025):J.addKick(-.02,-i.slashDir*.042,-i.slashDir*.032),J.addFovPunch(-3)):J.addKick(0,-i.slashDir*.02):(J.addKick(.065,0),Jf===`warhammer`&&J.addFovPunch(-4)))}function am(){let e=Il[Jf][Xf],t=Pl[Zf],{fx:n,fz:r}=Np(X.yaw,0),i=Math.hypot(n,r)||1,a=n/i,o=r/i;if(Yf=`ACTIVE`,tp=e.active,ep=e.active,Y.playWhoosh(Jf===`warhammer`||Xf===`heavy`,cp),pf>0){let e=++Jd;qd.set(e,new Set),Kd.push({id:e,x:X.x+a*1.15,y:X.y+1.18,z:X.z+o*1.15,vx:a*25,vz:o*25,yaw:X.yaw,spin:0,radius:2.35,life:1.15}),Y.playBoltFire(!0),J.addShake(.14)}(Jf===`warhammer`||pf>0||cp>.45)&&Ud.push({x:X.x+a*.48,y:X.y+1.25,z:X.z+o*.48,yaw:X.yaw,dir:t.slashDir,tiltZ:t.slashTiltZ,vertical:Zf===`OVERHEAD_SLAM`,upward:Zf===`FLIP_UPPERCUT`,radius:(Zf===`SWEEP_R2L`?2.45:2.18)+cp*.42,age:0,duration:.25}),Zf===`FLIP_UPPERCUT`?(J.addKick(.07,.04,.025),J.addFovPunch(4.5+cp*3),J.addShake(.08+cp*.08)):Xf===`light`?(J.addKick(-.02,t.slashDir*(.085+cp*.05),t.slashDir*(.07+cp*.04)),J.addFovPunch(4.5+cp*3.5),J.addShake(.09+cp*.1)):(J.addKick(-.07,0),J.addFovPunch(5.5))}function om(e,t){let n=Il[Jf].heavy,r=X.x+e*1.95,i=X.z+t*1.95;Bf.aoeSlams++,Y.playAoESlam(),J.addShake(Jf===`warhammer`?.44:.24),J.addKick(-.095,0),J.addFovPunch(6.5),Hd.push({x:r,y:.08,z:i,maxRadius:n.aoeRadius,age:0,duration:.34,color:0xfef08a},{x:r,y:.14,z:i,maxRadius:n.aoeRadius*.72,age:0,duration:.24,color:0xf97316}),Mp(r,.15,i,0xfde047);let a=0,o=!1,s=!1;for(let e of Z){if(!e.isAlive||up.has(e.id))continue;let t=e.x-r,c=e.z-i,l=Math.hypot(t,c);if(l>n.aoeRadius+e.radius)continue;up.add(e.id),a++;let u=Math.max(.1,l),d=t/u,f=c/u,p=1-Math.min(.45,l/n.aoeRadius*.45),m=Math.round(n.aoeDamage*p*Tf());Bf.damageDealt+=m;let h=e.hasShield&&e.shieldIntact,g=e.applyDamage(m,n.aoeStagger,d*n.aoeKnockback,f*n.aoeKnockback,.65,!0,n.aoeKnockUp,X.x,X.z,`physical`);h&&!e.shieldIntact?K.spawnShieldShatter(e.x,e.y+1.2,e.z,d,f):K.spawnHitBurst(e.x,e.y+1.1,e.z,d,f,!0),g.interruptedEvolution&&(Pf+=25,Y.playCounter(),$(`打斷突變進化！+25G`,1.4)),g.countered&&(o=!0,Bf.counters++),g.becameExecutable&&(s=!0),g.killed&&$p(e,d,f,e.archetype===`roller`?8:18,`AOE`)}o?(Y.playCounter(),J.triggerHitstop(.14),$(s?`反擊震地！按 [E] 處決`:`反擊破防！`,1.2)):s?(J.triggerHitstop(.09),J.triggerHitmarker(.2),$(`重擊破防 — 按 [E] 處決`,1.1)):a>0&&(J.triggerHitstop(.08),J.triggerHitmarker(.2),a>=2&&$(`震地擊飛 ×${a}`,1.05))}function sm(e,t){let n=null,r=3.2;for(let i of Z){if(!i.isExecutable)continue;let a=i.x-X.x,o=i.z-X.z,s=Math.hypot(a,o);s>(i.isElite?r+.65:r)||s<.01||(a*e+o*t)/s<.48||(r=s,n=i)}return n}function cm(e,t,n){let r=(t-e+Math.PI)%(Math.PI*2)-Math.PI;return r<-Math.PI&&(r+=Math.PI*2),e+r*n}function lm(e,t=6.2){let n=0;for(let r of Z)r!==e&&r.isAlive&&r.isAlerted&&Math.hypot(r.x-X.x,r.z-X.z)<=t&&n++;return n}function um(e){let t=Rd.resolveExecutionContext(X,e,jd),n=zl[t.type],r=e.x-X.x,a=e.z-X.z,o=Math.hypot(r,a)||1,s=r/o,c=a/o,l=e.isElite?n.idealDist+.55:n.idealDist,u=e.x-s*l,d=e.z-c*l,f=jd.resolveCircle(u,d,X.y,i.radius,0,0),p=Math.atan2(-s,-c);e.facingYaw=t.type===`BACK`?Math.atan2(-s,-c):Math.atan2(s,c),e.beginExecutionSequence(t.type,t.wallSide);let m=lm(e,6.2)>=2;Q={target:e,type:t.type,wallNormal:t.wallNormal,wallSide:t.wallSide,timer:0,duration:n.duration,startX:X.x,startZ:X.z,endX:f.x,endZ:f.z,startYaw:X.yaw,targetYaw:p,startPitch:X.pitch,beat1Done:!1,beat2Done:!1,corpseSwapped:!1,windupFovPulled:!1,crowdAmbush:m},Yf=`IDLE`,sp=!1,cp=0,X.vx=0,X.vz=0,Y.playWhoosh(!0,.8),m&&$(`周圍敵人過多，處決有被偷襲風險！`,.95)}function dm(e){let t=e.target,n=t.x-X.x,r=t.z-X.z,i=Math.hypot(n,r)||1,a=n/i,o=r/i,s=-o,c=a;if(t.hitFlashTimer=.16,t.execStaggerRecoil=1,Y.playBoneCrunch(),J.triggerHitstop(.11),J.addShake(.4),J.addFovPunch(5.5),J.triggerHitmarker(.2),Rf=Math.max(Rf,.32),e.type===`FRONT`)t.execLegsSevered=!0,K.spawnSeveredPart(`leg`,t.x-s*.22,.55,t.z-c*.22,-s*7.8+a*2.5,4.2,-c*7.8+o*2.5,t.hasShield),K.spawnSeveredPart(`leg`,t.x+s*.18,.55,t.z+c*.18,-s*5.6+a*4.2,5.1,-c*5.6+o*4.2,t.hasShield),K.spawnBloodFountain(t.x,.55,t.z,-s,.35,-c,30,5.8,.95),J.addKick(-.08,.1,.08);else if(e.type===`LEG`)K.spawnBloodFountain(t.x,.22,t.z,a,.6,o,24,5,.8),Hd.push({x:t.x,y:.06,z:t.z,maxRadius:1.9,age:0,duration:.24,color:0xdc2626}),J.addKick(-.12,-.06,0);else if(e.type===`HEAD`)t.execOnAllFours=!0,K.spawnBloodFountain(t.x,1.35,t.z,-s,.3,-c,28,5.5,.9),J.addKick(-.06,.12,.09);else if(e.type===`BACK`)t.execOnAllFours=!0,K.spawnBloodFountain(t.x,.6,t.z,a,.35,o,26,5.2,.88),J.addKick(-.09,-.08,0);else if(e.type===`WALL`){let n=e.wallNormal;n?(K.spawnWallBloodDecal(t.x-n.nx*.42,1.55,t.z-n.nz*.42,n.nx,n.nz,1.15),K.spawnBloodFountain(t.x,1.55,t.z,n.nx,.35,n.nz,30,5.5,.95)):K.spawnBloodFountain(t.x,1.55,t.z,-a,.35,-o,28,5.5,.95),Mp(t.x,1.55,t.z,0xfbbf24);let r=e.wallSide===1?-1:1;J.addKick(.05,r*.14,r*.1)}else t.execOnAllFours=!0,K.spawnBloodFountain(t.x,1.15,t.z,a,.4,o,24,5,.85),J.addKick(-.08,.08,0)}function fm(e){let t=e.target,n=zl[e.type],r=t.x-X.x,i=t.z-X.z,a=Math.hypot(r,i)||1,o=r/a,s=i/a,c=-s,l=o;if(Y.playGoreSplash(),J.triggerHitstop(n.hitstop),J.addShake(n.shake),J.addFovPunch(n.fovPunch),J.triggerHitmarker(.28),Rf=.88,e.type===`FRONT`)t.execHeadCrushed=!0,K.spawnBloodFountain(t.x,1.05,t.z,0,1,0,54,7.6,1.28),Hd.push({x:t.x,y:.08,z:t.z,maxRadius:3.4,age:0,duration:.32,color:0xdc2626}),J.addKick(-.18,.05,0);else if(e.type===`LEG`)t.execHeadSevered=!0,K.spawnSeveredPart(`head`,t.x,1.55,t.z,o*9.5+(Math.random()-.5)*3,11.5,s*9.5+(Math.random()-.5)*3,t.hasShield),K.spawnBloodFountain(t.x,1.48,t.z,o*.3,1.25,s*.3,52,6.2,1.32),J.addKick(.2,.1,.06);else if(e.type===`HEAD`)t.execHeadSevered=!0,K.spawnBloodFountain(t.x,.68,t.z,0,.85,0,58,8.2,1.3),Hd.push({x:t.x,y:.08,z:t.z,maxRadius:3.2,age:0,duration:.3,color:0xef4444}),J.addKick(-.18,-.06,0);else if(e.type===`BACK`){let e=(o*.82-c*.58)*23,n=(s*.82-l*.58)*23;K.spawnSeveredPart(`body`,t.x,.95,t.z,e,6.8,n,t.hasShield),K.spawnBloodFountain(t.x,.9,t.z,-c,.5,-l,50,7.5,1.25),Ud.push({x:X.x+o*.5,y:X.y+1,z:X.z+s*.5,yaw:X.yaw,dir:1,tiltZ:.08,vertical:!1,upward:!1,radius:2.8,age:0,duration:.28}),J.addKick(.05,.18,.16)}else if(e.type===`WALL`){t.execHeadSevered=!0;let n=e.wallNormal;n?(K.spawnWallBloodDecal(t.x-n.nx*.42,1.55,t.z-n.nz*.42,n.nx,n.nz,1.85),K.spawnBloodFountain(t.x,1.55,t.z,n.nx,.5,n.nz,56,7.6,1.3)):K.spawnBloodFountain(t.x,1.55,t.z,-o,.5,-s,56,7.6,1.3),Mp(t.x,1.55,t.z,0xfde047);let r=e.wallSide===1?-1:1;J.addKick(.08,r*.18,r*.12)}else t.execHeadSevered=!0,K.spawnBloodFountain(t.x,1.15,t.z,0,.9,0,50,7.2,1.2),J.addKick(-.16,0,0);Bf.executions++;let u=t.isElite?n.goldBonus+50:n.goldBonus,d=t.isElite?n.healAmount+12:n.healAmount;Pf+=u,Bf.kills++,Bf.streak++,Bf.streak>Bf.maxStreak&&(Bf.maxStreak=Bf.streak),e.type===`BACK`&&(e.corpseSwapped=!0,t.kill());let f=Of(`execution_detonate`),p=f>0?7.5:4.2;f>0&&(yp=Df().voltMaxEnergy,Hd.push({x:X.x,y:.14,z:X.z,maxRadius:p,age:0,duration:.36,color:0xef4444}),Y.playAoESlam());for(let e of Z){if(!e.isAlive)continue;let t=e.x-X.x,n=e.z-X.z,r=Math.hypot(t,n);if(r>.05&&r<=p){let i=t/r,a=n/r;if(f>0){let t=e.applyDamage(65*f,90,i*13,a*13,1.3,!0,3.8,X.x,X.z,`physical`);K.spawnHitBurst(e.x,e.y+1.2,e.z,i,a,!0),t.killed&&$p(e,i,a,e.archetype===`roller`?8:15,`AOE`)}else e.vx+=i*8.5,e.vz+=a*8.5,e.stunTimer=Math.max(e.stunTimer,.65),e.stunKind=`physical`,e.state=`STUNNED`}}Ff=Math.min(wf()+30,Math.max(Ff,Math.min(wf(),Ff+d))),$(`${n.label}  +${u}G  +${d}HP`,1.55)}function pm(e){let t=Il[Jf][Xf],n=Pl[Zf],{fx:r,fz:i}=Np(X.yaw,0),a=Math.hypot(r,i)||1,o=r/a,s=i/a,c=-s,l=o;if(Xf===`heavy`&&e<.34)return`NONE`;let u=1-(1-e)**3.4,d=n.slashDir*(n.maxSweepRad-n.maxSweepRad*2*u),f=Math.cos(d),p=Math.sin(d),m=o*f+c*p,h=s*f+l*p,g=0;Zf===`DIAG_DOWN_L2R`||Zf===`DIAG_DOWN_R2L`?g=.42-u*.84:Zf===`FLIP_UPPERCUT`?g=-.48+u*.96:Zf===`OVERHEAD_SLAM`&&(g=.4-u*.8);let _=t.range*n.wallReachFactor,v=jd.raycastHardStructure(X.x,X.y+1.35,X.z,m,g,h,_,.16),y=Jf===`warhammer`?.46:.48,b=null,x=1/0;for(let e of Z){if(!e.isAlive||up.has(e.id))continue;let n=e.x-X.x,r=e.z-X.z,i=Math.hypot(n,r);if(i>t.range+e.radius||Zd===`arena`&&!Md.hasClearLine(X.x,X.z,e.x,e.z,1.5))continue;let a=(n*o+r*s)/Math.max(.01,i);if(!(a<t.arcCos)){if(Xf===`light`){let e=(n*c+r*l)/Math.max(.01,i),t=Math.atan2(e,a),o=i<1.35?.9:y;if(Math.abs(t-d)>o)continue}i<x&&(x=i,b=e)}}if(v&&(!b||v.dist<x-.12))return Mp(v.x,v.y,v.z,0xfbbf24),Hd.push({x:v.x,y:v.y,z:v.z,maxRadius:1.15,age:0,duration:.18,color:0xfde047}),Y.playWallClank(),J.triggerHitstop(.085),J.addShake(.28),J.addKick(.04,-n.slashDir*.085,-n.slashDir*.055),$(`敲到硬物反彈！`,.72),`CLANK`;if(!b)return`NONE`;let S=Xf===`light`&&cp>=.45,C=1+(t.chargeDamageMult-1)*cp,w=1+(t.chargeStaggerMult-1)*cp,T=1+(t.chargeKnockbackMult-1)*cp,E=t.guardBreak||cp>=.55,D=t.ignoreRecoil?Z.filter(e=>{if(!e.isAlive||up.has(e.id))return!1;let n=e.x-X.x,r=e.z-X.z,i=Math.hypot(n,r);return i>t.range+e.radius||Zd===`arena`&&!Md.hasClearLine(X.x,X.z,e.x,e.z,1.5)?!1:(n*o+r*s)/Math.max(.01,i)>=t.arcCos}):[b],O=!1,k=!1,A=!1,j=!1;rp=.55;for(let e of D){up.add(e.id);let r=e.x-X.x,i=e.z-X.z,a=Math.max(.1,Math.hypot(r,i)),o=r/a,s=i/a,u=X.y+X.eyeHeight,d=Math.max(-1.15,Math.min(1.15,X.pitch)),f=(u+Math.tan(d)*Math.max(.75,a)-e.y)/Math.max(.6,e.height),p=r*c+i*l,m=p>=0?1:-1,h=`TORSO`;f<=.39?h=`LEGS`:f>=.76?h=`HEAD`:Math.abs(p)>e.radius*.52&&(h=`ARMS`),rp=Math.max(rp,h===`LEGS`?.96:h===`TORSO`?.66:h===`HEAD`?.44:.34);let g=h===`HEAD`?1.24:h===`LEGS`?.96:h===`ARMS`?.92:1,_=h===`LEGS`?1.28:h===`HEAD`?1.22:1,v=!X.isGrounded&&X.wallJumpEmpowered?1.45:1,y=Math.round(t.damage*n.damageMult*C*Tf()*v*g),b=Math.round(t.staggerPower*n.staggerMult*w*v*_),x=n.knockUp+(S||v>1?2.4:0),D=e.hasShield&&e.shieldIntact,M=e.applyDamage(y,b,o*t.knockback*T,s*t.knockback*T,Xf===`heavy`||S?.55:h===`LEGS`?.38:Zf===`FLIP_UPPERCUT`?.45:0,E||v>1,x,X.x,X.z,`physical`,h,m);if(M.blockedByShield){O=!0,Mp(e.x-o*.45,1.25,e.z-s*.45,3718648),Y.playWallClank(),J.triggerHitstop(.08),J.addShake(.24),$(`被隔板擋下 — 長按蓄力或右鍵破防`,1.05);continue}let N=e.y+e.height*(h===`LEGS`?.28:h===`HEAD`?.86:h===`ARMS`?.64:.56);D&&!e.shieldIntact?(j=!0,K.spawnShieldShatter(e.x,N,e.z,o,s)):(K.spawnBioMechHitBurst(e.x-o*e.radius*.65,N,e.z-s*e.radius*.65,o,s,h,S||Xf===`heavy`||M.countered),(h===`ARMS`||h===`TORSO`)&&Mp(e.x-o*e.radius*.65,N,e.z-s*e.radius*.65,0xfbbf24)),Bf.damageDealt+=y,Ld.propagateAlert(e.x,e.z,Z,12);let ee=Of(`vampiric_frenzy`);ee>0&&(Ff=Math.min(wf()+30,Ff+4*ee),sf=4);let te=Of(`chain_arc_weapon`);if(te>0){let t=Z.filter(t=>t!==e&&t.isAlive).map(t=>({o:t,d:Math.hypot(t.x-e.x,t.z-e.z)})).filter(e=>e.d<=6.5).sort((e,t)=>e.d-t.d).slice(0,2*te);if(t.length>0){let n=[[e.x,e.y+1.2,e.z]];for(let e of t){n.push([e.o.x,e.o.y+1.2,e.o.z]);let t=e.o.applyDamage(22*te,24,0,0,.55,!1,0,void 0,void 0,`electric`);K.spawnElementalBurst(e.o.x,e.o.y+1.1,e.o.z,`volt_overload`,5),t.killed&&$p(e.o,0,0,e.o.archetype===`roller`?8:15,`NORMAL`)}Vd.push({points:n,life:.22,color:0xfef08a})}}let ne=Of(`frost_shatter_nova`);if(ne>0&&(S||Xf===`heavy`)&&(e.slowTimer>0||e.poisonStacks>0||e.shockVulnTimer>0)){Hd.push({x:e.x,y:.16,z:e.z,maxRadius:5.5,age:0,duration:.3,color:3003583}),K.spawnElementalBurst(e.x,e.y+1.1,e.z,`frost`,14);for(let t of Z)!t.isAlive||Math.hypot(t.x-e.x,t.z-e.z)>5.5||t.applyDamage(45*ne,40,0,0,.6,!0,1.8,e.x,e.z,`physical`).killed&&$p(t,0,0,t.archetype===`roller`?8:15,`AOE`)}if(M.countered&&Of(`counter_overdrive`)>0){Hd.push({x:e.x,y:.18,z:e.z,maxRadius:6.2,age:0,duration:.34,color:0xfde047});for(let t of Z)t!==e&&t.isAlive&&Math.hypot(t.x-e.x,t.z-e.z)<=6.2&&(t.shieldIntact=!1,t.stunTimer=Math.max(t.stunTimer,1.8),t.stunKind=`electric`,t.state=`STUNNED`)}M.interruptedEvolution&&(Pf+=25,Y.playCounter(),$(`打斷突變進化！+25G`,1.4)),M.countered&&(k=!0,Bf.counters++),M.becameExecutable&&(A=!0),M.killed&&$p(e,o,s,e.archetype===`roller`?8:15,`NORMAL`)}return O&&D.length===1?`CLANK`:(k?(Y.playCounter(),J.triggerHitstop(.14),J.addShake(.42),J.addFovPunch(7.5),J.triggerHitmarker(.24),$(A?`反擊破防！按 [E] 處決`:`反擊打斷！重度暈眩`,1.15)):(Y.playMeatHit(Jf===`warhammer`||Xf===`heavy`,cp),J.triggerHitstop(t.hitstop+cp*.045),J.addShake(t.shake+cp*.14),J.addFovPunch(t.fovPunch+cp*3),J.triggerHitmarker(.18),A?$(`目標瀕死 — 按 [E] 處決`,1.1):j&&(Y.playWallClank(),$(`防爆隔板已砸碎！`,1))),Zf===`FLIP_UPPERCUT`?J.addKick(.085,.04,0):Xf===`light`?J.addKick(-.03,n.slashDir*.07,n.slashDir*.048):J.addKick(-.1,0),`HIT`)}function mm(e,t,n){if(Bf.damageDealt+=t,K.spawnElementalBurst(e.x,e.y+1.1,e.z,`poison`,4),n){let t=Df();if(t.poisonSpreadOnDeath){Hd.push({x:e.x,y:.14,z:e.z,maxRadius:6.5,age:0,duration:.36,color:4906624}),K.spawnElementalBurst(e.x,e.y+1.2,e.z,`poison`,16);for(let n of Z)n!==e&&n.isAlive&&Math.hypot(n.x-e.x,n.z-e.z)<=6.5&&n.applyPoison(t.poisonDpsPerStack,t.poisonDuration);$(`劇毒爆散！毒素擴散至周圍敵人`,1.15)}}}function hm(e){return e>=2?0xe879f9:e===1?0xfef08a:8246268}function gm(e){let t=Df();q.onSpellComboHit(.5),Bf.spellCombos++,Y.playLightning(!0);let n=q.x,r=q.y,i=q.z,a=t.voltConductorRadius,o=t.voltConductorBonusDmg,s=hm(t.voltVisualTier),c=[];for(let e of Z)e.isAlive&&Math.hypot(e.x-n,e.z-i)<=a&&c.push(e);Vd.push({points:[e,[n,r,i]],life:.36,color:s});for(let e of c){Vd.push({points:[[n,r,i],[e.x,e.y+e.height*.6,e.z]],life:.34,color:t.voltVisualTier>=2?0xfef08a:0xe0f2fe}),Bf.damageDealt+=o,t.voltShockVulnDuration>0&&e.applyShockVuln(t.voltShockVulnDuration);let a=e.applyDamage(o,48,0,0,Ll.conductorStun,!0,0,void 0,void 0,`electric`);K.spawnElementalBurst(e.x,e.y+1.2,e.z,`volt_overload`,12),a.killed&&$p(e,0,0,e.archetype===`roller`?8:15,`AOE`)}Hd.push({x:n,y:Math.max(.15,r*.35),z:i,maxRadius:a,age:0,duration:.42,color:s},{x:n,y:Math.max(.22,r*.4),z:i,maxRadius:a*.62,age:0,duration:.28,color:0xfef08a}),K.spawnElementalBurst(n,r,i,`volt_overload`,20),J.triggerHitstop(.08),J.addShake(.32),J.addFovPunch(6.5),J.triggerHitmarker(.24),$(`雷霆導爆！麻痺 ×${c.length}`,1.35)}function _m(e,t,n){let r=Rl.snap_bolts,i=Df();Ap();let a=[];for(let e=0;e<i.boltMaxSlots;e++)mp[e]&&a.push(e);if(a.length===0){if(vp>0)return;for(let e=0;e<i.boltMaxSlots;e++)mp[e]=!0;gp=r.snapDuration,Y.playSnap(),J.addKick(.04,-.045);return}if(_p>0)return;let o=a[Math.floor(Math.random()*a.length)];mp[o]=!1,_p=i.boltFireCooldown,kp()===0&&(vp=i.boltReloadCooldown);let s=Fl[o],c=X.getRenderPose(1),l=Math.cos(X.yaw),u=-Math.sin(X.yaw);Ad.camera.updateMatrixWorld(!0);let d=Fd.getBoltSlotWorldPos(o),f=d?d.x:c.x-l*(.45-s.offsetX)+e*.55,p=d?d.y:c.y-.12+s.offsetY+t*.55,m=d?d.z:c.z-u*(.45-s.offsetX)+n*.55,h=24;q.isTargetedByRay(c.x,c.y,c.z,e,t,n,26)&&(h=Math.hypot(q.x-c.x,q.y-c.y,q.z-c.z));let g=c.x+e*h,_=c.y+t*h,v=c.z+n*h,y=g-f,b=_-p,x=v-m,S=Math.hypot(y,b,x)||1,C=s.shape===`gemini_star`||i.geminiStarTier>=2||i.geminiStarTier===1&&o%2==0,w=C?i.geminiStarTier>=1?1.45:1.12:1,T=r.boltSpeed*s.speedMult*i.boltSpeedMult,E=Math.round(r.boltDamage*s.damageMult*i.boltDamageMult*w),D=C?8490232:i.poisonDpsPerStack>0&&i.slowFactor>0?3003583:i.poisonDpsPerStack>0?4906624:i.slowFactor>0?8246268:s.color;Bd.push({id:++hp,shape:C?`gemini_star`:s.shape,color:D,trailColor:C?0xc084fc:D,x:f,y:p,z:m,vx:y/S*T,vy:b/S*T,vz:x/S*T,damage:E,stagger:Math.round(r.boltStagger*(C?1.35:1)),life:1.9,isRicochet:!1,isGeminiStar:C,hasVenom:i.poisonDpsPerStack>0,hasFrost:i.slowFactor>0,homingTarget:null,trail:[[f,p,m]]}),Y.playBoltFire(C&&i.geminiStarTier>0),J.addShake(C?.06:.042),J.addKick(.018,0)}function vm(e,t,n){let r=Df(),i=Rl.chain_lightning;if(!vf&&yp<r.voltTapCost){$(`雷霆電能不足，稍候回復`,.85);return}vf||(yp=Math.max(0,yp-r.voltTapCost)),bp=i.regenDelay,Ep=1;let a=X.getRenderPose(1),o=Math.cos(X.yaw),s=-Math.sin(X.yaw);Ad.camera.updateMatrixWorld(!0);let c=Fd.getLeftPalmWorldPos(),l=c?[c.x,c.y,c.z]:[a.x-o*.36+e*.6,a.y-.18+t*.5,a.z-s*.36+n*.6];if(q.isTargetedByRay(a.x,a.y,a.z,e,t,n,i.castRange+5)){gm(l);return}Y.playLightning(r.voltVisualTier>=2);let u=hm(r.voltVisualTier),d=null,f=1/0;for(let r of Z){if(!r.isAlive)continue;let o=r.x-a.x,s=r.y+r.height*.55-a.y,c=r.z-a.z,l=Math.hypot(o,s,c);if(l>i.castRange||l<.1)continue;let u=(o*e+s*t+c*n)/l;if(u<.72)continue;let p=l*(1.5-u);p<f&&(f=p,d=r)}if(J.addShake(.14+r.voltVisualTier*.04),J.addFovPunch(3+r.voltVisualTier),!d){Vd.push({points:[l,[a.x+e*10,a.y+t*10,a.z+n*10]],life:.2,color:u});return}let p=new Set([d]),m=[d];for(;m.length<r.voltTapMaxTargets;){let e=m[m.length-1],t=null,n=r.voltTapChainRadius;for(let r of Z){if(!r.isAlive||p.has(r))continue;let i=Math.hypot(r.x-e.x,r.z-e.z);i<n&&(n=i,t=r)}if(!t)break;p.add(t),m.push(t)}let h=[l];for(let e of m){h.push([e.x,e.y+e.height*.6,e.z]),Bf.damageDealt+=r.voltTapDamage,r.voltShockVulnDuration>0&&e.applyShockVuln(r.voltShockVulnDuration);let t=e.applyDamage(r.voltTapDamage,20,0,0,r.voltTapStun,!1,0,void 0,void 0,`electric`);r.voltVisualTier>=1?K.spawnElementalBurst(e.x,e.y+1.2,e.z,`volt_overload`,8+r.voltVisualTier*4):K.spawnHitBurst(e.x,e.y+1.2,e.z,0,0,!1),t.interruptedEvolution&&(Pf+=25,Y.playCounter(),$(`雷霆擊打斷突變！+25G`,1.4)),t.killed&&$p(e,0,0,e.archetype===`roller`?8:15,`NORMAL`)}if(Vd.push({points:h,life:.28,color:u}),J.triggerHitmarker(.2),q.isActive){let e=m[m.length-1];Math.hypot(e.x-q.x,e.z-q.z)<7.5&&gm([e.x,1.2,e.z])}}function ym(e,t,n,r){let i=Df(),a=Rl.chain_lightning,o=i.voltBeamDrainPerSec*e;if(!vf&&(yp=Math.max(0,yp-o),yp<=.5)){Cp=!1,xp=!1,bp=a.regenDelay+.35,$(`雷霆電能耗盡！`,.9);return}bp=a.regenDelay,Ep=.85;let s=X.getRenderPose(1),c=Math.cos(X.yaw),l=-Math.sin(X.yaw);Ad.camera.updateMatrixWorld(!0);let u=Fd.getLeftPalmWorldPos(),d=u?[u.x,u.y,u.z]:[s.x-c*.36+t*.62,s.y-.16+n*.52,s.z-l*.36+r*.62];if(q.isTargetedByRay(s.x,s.y,s.z,t,n,r,a.beamRange+4)){Cp=!1,xp=!1,gm(d);return}let f=hm(i.voltVisualTier),p=null,m=1/0;for(let e of Z){if(!e.isAlive)continue;let i=e.x-s.x,o=e.y+e.height*.55-s.y,c=e.z-s.z,l=Math.hypot(i,o,c);if(l>a.beamRange||l<.1)continue;let u=(i*t+o*n+c*r)/l;if(u<.72)continue;let d=l*(1.45-u);d<m&&(m=d,p=e)}if(Tp-=e,Tp<=0&&(Tp=.24,Y.playLightning(!1),J.addShake(.055)),!p){Vd.push({points:[d,[s.x+t*11,s.y+n*11,s.z+r*11]],life:.06,color:f});return}let h=[p];if(i.voltBeamExtraTargets>0){let e=Z.filter(e=>e!==p&&e.isAlive).map(e=>({e,d:Math.hypot(e.x-p.x,e.z-p.z)})).filter(e=>e.d<=6.8).sort((e,t)=>e.d-t.d).slice(0,i.voltBeamExtraTargets);for(let t of e)h.push(t.e)}let g=[p.x,p.y+p.height*.58,p.z];Vd.push({points:[d,g],life:.06,color:f},{points:[d,g],life:.05,color:0xffffff});for(let e=1;e<h.length;e++){let t=h[e];Vd.push({points:[g,[t.x,t.y+t.height*.58,t.z]],life:.06,color:i.voltVisualTier>=2?0xfef08a:f})}for(let e of h)!e.isExecutable&&!e.isBeingExecuted&&(e.isAlerted=!0,e.stunTimer=Math.max(e.stunTimer,.34),e.stunKind=`electric`,e.state=`STUNNED`,e.vx*=.85,e.vz*=.85),i.voltShockVulnDuration>0&&e.applyShockVuln(i.voltShockVulnDuration);if(wp-=e,wp<=0){wp=.18;let e=Math.max(2,Math.round(i.voltBeamDps*.18));for(let t of h){Bf.damageDealt+=e;let n=t.applyDamage(e,14,0,0,.34,!1,0,void 0,void 0,`electric`);K.spawnElementalBurst(t.x,t.y+t.height*.55,t.z,`volt_overload`,5),n.interruptedEvolution&&(Pf+=25,Y.playCounter(),$(`電弧流鎖死突變！+25G`,1.3)),n.killed&&$p(t,0,0,t.archetype===`roller`?8:15,`NORMAL`)}J.triggerHitmarker(.12)}}function bm(e){let t=Df();for(let n=Bd.length-1;n>=0;n--){let r=Bd[n];if(r.life-=e,r.isRicochet&&r.homingTarget&&r.homingTarget.isAlive){let e=r.homingTarget.x,t=r.homingTarget.y+r.homingTarget.height*.6,n=r.homingTarget.z,i=e-r.x,a=t-r.y,o=n-r.z,s=Math.hypot(i,a,o)||1;r.vx=i/s*48,r.vy=a/s*48,r.vz=o/s*48}r.x+=r.vx*e,r.y+=r.vy*e,r.z+=r.vz*e,r.trail.push([r.x,r.y,r.z]);let i=r.isRicochet?14:9;if(r.trail.length>i&&r.trail.shift(),!r.isRicochet&&q.checkBoltIntersection(r.x,r.y,r.z)){let e=Z.filter(e=>e.isAlive).map(e=>({e,d:Math.hypot(e.x-q.x,e.z-q.z)})).filter(e=>e.d<Ll.ricochetSearchRadius).sort((e,t)=>e.d-t.d);if(e.length>0){let n=e[0].e;if(r.isRicochet=!0,r.homingTarget=n,r.damage=Math.round(r.damage*Ll.ricochetDamageMult),r.stagger=Ll.ricochetStagger,r.life=1.6,r.x=q.x,r.y=q.y,r.z=q.z,r.trail.push([r.x,r.y,r.z]),r.isGeminiStar&&t.geminiStarTier>=2||Of(`ricochet_storm`)>0){let t=e[1]?.e??n;Bd.push({id:++hp,shape:`gemini_star`,color:0xf472b6,trailColor:0xfef08a,x:q.x,y:q.y+.18,z:q.z,vx:-r.vx*.4,vy:6,vz:-r.vz*.4,damage:r.damage,stagger:r.stagger,life:1.65,isRicochet:!0,isGeminiStar:!0,hasVenom:r.hasVenom,hasFrost:r.hasFrost,homingTarget:t,trail:[[q.x,q.y+.18,q.z]]}),K.spawnElementalBurst(q.x,q.y,q.z,`gemini`,18),$(`雙子星芒撞錘・雙星分裂鎖敵！`,1)}else $(`遺物撞錘折射鎖敵！`,.85);Bf.spellCombos++,q.onSpellComboHit(.32),Y.playBoltFire(!0),Hd.push({x:q.x,y:q.y,z:q.z,maxRadius:2.4,age:0,duration:.24,color:r.isGeminiStar?0xc084fc:3718648}),J.triggerHitstop(.032),J.addShake(.1);continue}}if(r.life<=0||r.y<.05||!r.isRicochet&&jd.intersectsSolidPoint(r.x,r.y,r.z,.14)){Yd.has(r.id)&&(Yd.delete(r.id),wm(r.x,Math.max(.2,r.y),r.z)),Bd.splice(n,1);continue}let a=!1;for(let e of Z)if(e.isAlive&&Math.hypot(r.x-e.x,r.z-e.z)<=e.radius+(r.isRicochet?.55:.3)&&r.y>=e.y-.1&&r.y<=e.y+e.height+.35){let n=Math.hypot(r.vx,r.vz)||1,i=r.vx/n,o=r.vz/n,s=r.isRicochet||r.isGeminiStar&&t.geminiStarTier>=1,c=e.applyDamage(r.damage,r.stagger,i*(r.isRicochet?6.2:2.8),o*(r.isRicochet?6.2:2.8),0,s,0,r.x-i,r.z-o,`physical`);c.blockedByShield?(Mp(r.x,r.y,r.z,3718648),Y.playWallClank()):(Bf.damageDealt+=r.damage,r.hasVenom&&t.poisonDpsPerStack>0&&(e.applyPoison(t.poisonDpsPerStack,t.poisonDuration),K.spawnElementalBurst(r.x,r.y,r.z,`poison`,8)),r.hasFrost&&t.slowFactor>0&&(e.applySlow(t.slowFactor,t.slowDuration),K.spawnElementalBurst(r.x,r.y,r.z,`frost`,9)),r.isGeminiStar?K.spawnElementalBurst(r.x,r.y,r.z,`gemini`,12):K.spawnHitBurst(r.x,r.y,r.z,i,o,r.isRicochet),Y.playMeatHit(!1,r.isRicochet||r.isGeminiStar?.55:0)),c.interruptedEvolution&&(Pf+=25,Y.playCounter(),$(`遠程攔截成功，突變中斷！+25G`,1.4)),c.killed&&$p(e,i,o,e.archetype===`roller`?8:15,`NORMAL`),J.triggerHitmarker(),a=!0;break}a&&(Yd.has(r.id)&&(Yd.delete(r.id),wm(r.x,r.y,r.z)),Bd.splice(n,1))}}function xm(e,t){let n=Jf===`warhammer`||pf>0,r=Of(`wall_quake_surge`),i=r>0?1+.45*r:1,a=1+Math.min(.45,Math.max(0,(e-1.5)*.14)),o=t>=2?1.32:1,s=(n?6.6:5.4)*i*(t>=2?1.15:1),c=Math.round((n?122:90)*Tf()*a*o);Bf.aoeSlams++,Y.playAoESlam(),J.triggerHitstop(n?.13:.085),J.addShake(n?.56:.36),J.addKick(-.14,0),J.addFovPunch(9.5),r>0&&(ap=0),Hd.push({x:X.x,y:.08,z:X.z,maxRadius:s,age:0,duration:.42,color:n?0xf97316:0xef4444},{x:X.x,y:.16,z:X.z,maxRadius:s*.68,age:0,duration:.3,color:0xfef08a},{x:X.x,y:.24,z:X.z,maxRadius:s*.4,age:0,duration:.22,color:0xffffff}),Mp(X.x,.2,X.z,0xfde047),n||Ud.push({x:X.x,y:1.05,z:X.z,yaw:X.yaw,dir:1,tiltZ:.08,vertical:!1,upward:!1,radius:s*.72,age:0,duration:.3},{x:X.x,y:1.25,z:X.z,yaw:X.yaw+Math.PI,dir:-1,tiltZ:-.08,vertical:!1,upward:!1,radius:s*.72,age:0,duration:.3});let l=0;for(let e of Z){if(!e.isAlive)continue;let t=e.x-X.x,i=e.z-X.z,a=Math.hypot(t,i);if(a>s+e.radius)continue;l++;let o=Math.max(.1,a),u=r>0?-.65:1,d=t/o*u,f=i/o*u,p=1-Math.min(.35,a/s*.35),m=Math.round(c*p);Bf.damageDealt+=m;let h=e.hasShield&&e.shieldIntact,g=e.applyDamage(m,140,d*14.5,f*14.5,1.15,!0,n?6.8:4.2,X.x,X.z,`physical`);h&&!e.shieldIntact?K.spawnShieldShatter(e.x,e.y+1.2,e.z,t/o,i/o):K.spawnHitBurst(e.x,e.y+1.2,e.z,t/o,i/o,!0),g.killed&&$p(e,t/o,i/o,e.archetype===`roller`?8:20,`AOE`)}!n&&l>0&&(Ff=Math.min(wf()+30,Ff+10),sf=Math.max(sf,4));let u=n?t>=2?`二段蹬牆・裂地撼地擊！`:`蹬牆特攻・撼地擊！`:t>=2?`二段蹬牆・血月空降旋斬！`:`蹬牆特攻・空降旋斬！`;$(l>0?`${u} 命中 ×${l}`:u,1.35)}function Sm(){if(!ff||hf)return;let e=ff;ff=null,e===`reaper_scythe`?(pf=u.reaper_scythe.duration,Y.playChargeReady(),$(`死神鐮刀覺醒（14 秒）：每次揮擊射出旋轉鐮刃！`,1.8)):(Yf=`IDLE`,sp=!1,cp=0,hf={mode:e,timer:0,duration:e===`singularity_orb`?.62:.54,fired:!1},Y.playSnap(),J.addFovPunch(-4.5))}function Cm(e,t,n,r){let i=X.getRenderPose(1),a=Math.cos(X.yaw),o=-Math.sin(X.yaw);if(e===`embrace_barrage`){for(let e=0;e<7;e++){let s=(e-3)*.085,c=Math.cos(s),l=Math.sin(s),u=(t*c+a*l)*38,d=(n+.04)*38,f=(r*c+o*l)*38,p=++hp;Yd.add(p),Bd.push({id:p,shape:`star_lance`,color:0xf97316,trailColor:0xfef08a,x:i.x+t*.9+a*(e-3)*.16,y:i.y-.12+Math.cos((e-3)*.4)*.1,z:i.z+r*.9+o*(e-3)*.16,vx:u,vy:d,vz:f,damage:58,stagger:80,life:2.2,isRicochet:!1,isGeminiStar:!0,hasVenom:!1,hasFrost:!1,homingTarget:null,trail:[[i.x+t*.9,i.y-.12,i.z+r*.9]]})}Y.playAoESlam(),J.addShake(.35),J.addFovPunch(8.5),$(`懷抱爆裂彈幕・七連高爆齊射！`,1.4)}else if(e===`singularity_orb`){let e=9.5;for(let n=2;n<=10;n+=.75)if(jd.intersectsSolidPoint(i.x+t*n,1.4,i.z+r*n,.5)){e=Math.max(2,n-1.2);break}let n=i.x+t*e,a=i.z+r*e;Gd.push({x:n,y:1.55,z:a,age:0,duration:3.8,radius:12.5}),Y.playLightning(!0),J.addShake(.32),J.addFovPunch(7),$(`奇點黑洞展開 — 聚攏壓扁全場敵群！`,1.7)}else if(e===`orbital_rail_lance`){let e=[i.x+t*.8,i.y-.12,i.z+r*.8],a=[i.x+t*42,Math.max(.4,i.y+n*42),i.z+r*42];Vd.push({points:[e,a],life:.45,color:3718648},{points:[e,a],life:.38,color:0xffffff},{points:[e,a],life:.42,color:0xfef08a});let o=0;for(let e of Z){if(!e.isAlive)continue;let a=e.x-i.x,s=e.y+e.height*.5-i.y,c=e.z-i.z,l=a*t+s*n+c*r;if(!(l<.5||l>42)&&a*a+s*s+c*c-l*l<=(e.radius+1.45)*(e.radius+1.45)){o++,Bf.damageDealt+=165;let n=e.applyDamage(165,160,t*14,r*14,2.8,!0,3,i.x,i.z,`electric`);K.spawnElementalBurst(e.x,e.y+1.2,e.z,`volt_overload`,16),n.killed&&$p(e,t,r,e.archetype===`roller`?8:20,`AOE`)}}Y.playLightning(!0),Y.playAoESlam(),J.triggerHitstop(.11),J.addShake(.45),J.addFovPunch(10),$(`高壓電磁軌道槍・貫穿 ×${o}！`,1.5)}else{Hd.push({x:X.x,y:.14,z:X.z,maxRadius:14,age:0,duration:.45,color:3003583});let e=0;for(let t of Z)t.isAlive&&Math.hypot(t.x-X.x,t.z-X.z)<=14&&(e++,t.isAlerted=!0,t.vy=10.5,t.y=Math.max(t.y,.35),t.stunTimer=Math.max(t.stunTimer,2.5),t.stunKind=`electric`,t.state=`STUNNED`,Xd.push({enemy:t,timer:1.8,slammed:!1}));Y.playAoESlam(),J.addShake(.34),J.addFovPunch(8),$(`重力反轉！吊起 ×${e} 名敵人準備砸地！`,1.6)}}function wm(e,t,n){Hd.push({x:e,y:Math.max(.12,t),z:n,maxRadius:4,age:0,duration:.28,color:0xf97316},{x:e,y:Math.max(.18,t),z:n,maxRadius:2.5,age:0,duration:.2,color:0xfef08a}),Mp(e,t,n,0xf97316),Y.playAoESlam(),J.addShake(.2);for(let t of Z){if(!t.isAlive)continue;let r=t.x-e,i=t.z-n,a=Math.hypot(r,i);if(a>4+t.radius)continue;let o=Math.max(.1,a),s=t.applyDamage(68,85,r/o*11,i/o*11,.9,!0,3.6,e,n,`physical`);Bf.damageDealt+=68,K.spawnHitBurst(t.x,t.y+1.1,t.z,r/o,i/o,!0),s.killed&&$p(t,r/o,i/o,t.archetype===`roller`?8:18,`AOE`)}}function Tm(e,t,n,r){for(let e of df)if(!e.collected&&Math.hypot(X.x-e.x,X.y+1.1-e.y,X.z-e.z)<=2.15){e.collected=!0;let t=u[e.cardId];Y.playChargeReady(),J.addFovPunch(5),K.spawnElementalBurst(e.x,e.y,e.z,`gemini`,20),e.cardId===`reaper_scythe`?(pf=t.duration,$(`搶到【旋轉死神鐮刀】14 秒內每次揮擊射出穿透鐮刃！`,2)):(ff=e.cardId,$(`搶到場地卡【${t.name}】按 [G] 施放！`,2)),Zd===`hub`&&(mf=6)}if(Zd===`hub`&&mf>0&&(mf-=e,mf<=0&&(df.length=0,df.push({id:`range-card-${Date.now()}`,cardId:d[Math.floor(Math.random()*d.length)],x:-22.5,y:3.55,z:2.7,collected:!1}))),hf){hf.timer+=e;let i=hf.timer/hf.duration;!hf.fired&&i>=.56&&(hf.fired=!0,Cm(hf.mode,t,n,r)),i>=1&&(hf=null)}pf>0&&(pf=Math.max(0,pf-e));for(let t=Kd.length-1;t>=0;t--){let n=Kd[t];n.life-=e,n.x+=n.vx*e,n.z+=n.vz*e,n.spin+=e*22;let r=qd.get(n.id);for(let e of Z)if(e.isAlive&&!r?.has(e.id)&&Math.hypot(e.x-n.x,e.z-n.z)<=n.radius+e.radius){r?.add(e.id);let t=Math.hypot(n.vx,n.vz)||1,i=n.vx/t,a=n.vz/t,o=e.applyDamage(75,85,i*9.5,a*9.5,.55,!0,1.8,n.x,n.z,`physical`);Bf.damageDealt+=75,K.spawnHitBurst(e.x,e.y+1.2,e.z,i,a,!0),Y.playMeatHit(!0,.6),J.triggerHitmarker(.16),o.killed&&$p(e,i,a,e.archetype===`roller`?8:16,`AOE`)}(n.life<=0||jd.intersectsSolidPoint(n.x,n.y,n.z,.35))&&(qd.delete(n.id),Kd.splice(t,1))}for(let t=Gd.length-1;t>=0;t--){let n=Gd[t],r=Math.floor(n.age/.32);n.age+=e;let i=Math.floor(n.age/.32)>r;for(let t of Z){if(!t.isAlive||t.isBeingExecuted)continue;let r=n.x-t.x,a=n.z-t.z,o=Math.hypot(r,a);if(!(o>n.radius)){if(o>.45){let i=(1-o/n.radius)*32+10;t.vx+=r/o*i*e,t.vz+=a/o*i*e}if(t.y=Math.max(.25,t.y+(.85-t.y)*Math.min(1,5*e)),t.vy=0,t.isExecutable||(t.stunTimer=Math.max(t.stunTimer,.35),t.stunKind=`electric`,t.state=`STUNNED`),i){let e=t.applyDamage(16,20,0,0,.35,!0,0,n.x,n.z,`electric`);Bf.damageDealt+=16,e.killed&&$p(t,0,0,t.archetype===`roller`?8:15,`AOE`)}}}if(n.age>=n.duration){Hd.push({x:n.x,y:.2,z:n.z,maxRadius:8.8,age:0,duration:.45,color:0xa855f7},{x:n.x,y:.3,z:n.z,maxRadius:5.5,age:0,duration:.3,color:0xf472b6}),K.spawnElementalBurst(n.x,n.y,n.z,`gemini`,28),Y.playAoESlam(),Y.playLightning(!0),J.triggerHitstop(.1),J.addShake(.45);for(let e of Z)if(e.isAlive&&Math.hypot(e.x-n.x,e.z-n.z)<=8.8){let t=e.applyDamage(115,140,0,0,1.5,!0,4.5,n.x,n.z,`physical`);Bf.damageDealt+=115,t.killed&&$p(e,0,0,e.archetype===`roller`?8:20,`AOE`)}Gd.splice(t,1)}}for(let t=Xd.length-1;t>=0;t--){let n=Xd[t],r=n.enemy;if(!r.isAlive||r.isBeingExecuted)Xd.splice(t,1);else if(n.timer-=e,n.timer>0)r.y=Math.max(r.y,2.8+Math.sin(n.timer*5)*.25),r.vy=0;else if(!n.slammed){n.slammed=!0,r.vy=-28,r.y=0;let e=r.applyDamage(95,130,0,0,1.6,!0,0,X.x,X.z,`physical`);Bf.damageDealt+=95,Hd.push({x:r.x,y:.1,z:r.z,maxRadius:3,age:0,duration:.25,color:3003583}),K.spawnHitBurst(r.x,.3,r.z,0,0,!0),e.killed&&$p(r,0,0,r.archetype===`roller`?8:18,`AOE`),Y.playAoESlam(),J.addShake(.28),Xd.splice(t,1)}}}new e(e=>{if(rm.tickBuffers(e),J.update(e),K.updateDebris(e,jd),Zd===`hub`&&Pd.updateAnimations(e),zf||Qd!==`none`)return;if(If>0&&(If=Math.max(0,If-e)),ap>0&&(ap=Math.max(0,ap-e)),sf>0&&(sf=Math.max(0,sf-e)),af>0&&(of>0?of=Math.max(0,of-e):rf<af&&(rf=Math.min(af,rf+12*e))),cf>0&&(cf-=e,cf<=0&&!lf&&Zd===`arena`&&!zf)){Bp();return}if(Lf>0&&(Lf=Math.max(0,Lf-e*2.8),ou.style.opacity=Lf.toFixed(2)),Rf>0&&(Rf=Math.max(0,Rf-e*1.45),su.style.opacity=Rf.toFixed(2)),Dp>0&&(Dp-=e,Dp<=0&&(zu.style.display=`none`)),Iu.classList.toggle(`active`,J.isHitmarkerActive),J.tickHitstop(e))return;Yf===`IDLE`&&$f>0&&($f-=e,$f<=0&&(Qf=0)),gp>0&&(gp=Math.max(0,gp-e)),_p>0&&(_p=Math.max(0,_p-e)),vp>0&&(vp=Math.max(0,vp-e)),Ep>0&&(Ep=Math.max(0,Ep-e*3.5));let t=Df();vf?yp=t.voltMaxEnergy:Cp||(bp>0?bp=Math.max(0,bp-e):yp<t.voltMaxEnergy&&(yp=Math.min(t.voltMaxEnergy,yp+t.voltRegenPerSec*e)));for(let t=Vd.length-1;t>=0;t--)Vd[t].life-=e,Vd[t].life<=0&&Vd.splice(t,1);for(let t=Hd.length-1;t>=0;t--)Hd[t].age+=e,Hd[t].age>=Hd[t].duration&&Hd.splice(t,1);for(let t=Ud.length-1;t>=0;t--)Ud[t].age+=e,Ud[t].age>=Ud[t].duration&&Ud.splice(t,1);for(let t=Wd.length-1;t>=0;t--)Wd[t].age+=e,Wd[t].age>=Wd[t].duration&&Wd.splice(t,1);let{fx:n,fy:r,fz:i}=Np(X.yaw,X.pitch),{fx:a,fz:s}=Np(X.yaw,0);if(Q){let t=zl[Q.type],n=Q.timer/Q.duration,r=!Q.beat2Done&&n>=t.beat2At-.11&&n<t.beat2At-.02?e*.48:e;Q.timer+=r;let i=Math.min(1,Q.timer/Q.duration);Q.target.execProgress=i,Q.crowdAmbush=lm(Q.target,6.2)>=2;let a=1-(1-Math.min(1,i/.22))**3;X.x=Q.startX+(Q.endX-Q.startX)*a,X.z=Q.startZ+(Q.endZ-Q.startZ)*a,X.yaw=cm(Q.startYaw,Q.targetYaw,a);let o=-.24;if(o=Q.type===`FRONT`?i<.34?-.38:i<.58?-.04:i<.72?-.26:-.36:Q.type===`LEG`?i<.36?-.62:i<.68?-.12:.24:Q.type===`HEAD`?i<.35?-.12:i<.58?-.18:i<.72?-.42:-.52:Q.type===`BACK`?i<.34?-.38:-.3:Q.type===`WALL`?-.06:i<.34?-.28:-.36,X.pitch+=(o-X.pitch)*Math.min(1,14*e),!Q.windupFovPulled&&i>=t.beat2At-.16&&(Q.windupFovPulled=!0,J.addFovPunch(-7),Y.playWhoosh(!0,1)),!Q.beat1Done&&i>=t.beat1At&&(Q.beat1Done=!0,dm(Q)),!Q.beat2Done&&i>=t.beat2At&&(Q.beat2Done=!0,fm(Q)),Q.beat2Done&&!Q.corpseSwapped&&i>=t.beat2At+.14){Q.corpseSwapped=!0;let e=Q.target,t=e.x-X.x,n=e.z-X.z,r=Math.hypot(t,n)||1;K.spawnExecutionCorpse(e,Q.type,t/r,n/r),e.kill()}if(i>=1){if(!Q.corpseSwapped){let e=Q.target,t=e.x-X.x,n=e.z-X.z,r=Math.hypot(t,n)||1;K.spawnExecutionCorpse(e,Q.type,t/r,n/r),e.kill()}Q.target.clearExecutionFlags(),Q=null}}else if(rm.isPointerLocked){X.update(e,rm,jd);let t=X.consumeDiveLanding();if(t&&xm(t.peakY,t.chain),rm.consumeBuffer(`useFieldCard`)&&ff&&!hf&&Sm(),Yf===`IDLE`&&!sp&&!q.isActive&&(rm.consumeBuffer(`weapon1`)&&(Jf=`warhammer`,Qf=0),rm.consumeBuffer(`weapon2`)&&(Jf=`axe`,Qf=0)),rm.consumeBuffer(`openSkills`)){Up();return}if(rm.consumeBuffer(`switchMagic`)&&(pp=pp===`snap_bolts`?`chain_lightning`:`snap_bolts`,xp=!1,Cp=!1),!Id.heldProp&&rm.consumeBuffer(`castMagic`)&&(pp===`snap_bolts`?_m(n,r,i):(xp=!0,Sp=0,Cp=!1)),xp&&pp===`chain_lightning`&&!Id.heldProp?rm.isDown(`KeyQ`)?(Sp+=e,Sp>=Rl.chain_lightning.holdThreshold&&(Cp=!0,ym(e,n,r,i))):(Cp||vm(n,r,i),xp=!1,Cp=!1,Sp=0):Cp=!1,rm.consumeBuffer(`weaponSkill`)&&!Id.heldProp&&Yf===`IDLE`&&!sp){if(q.isActive)q.recall(),Y.playWhoosh(!1,.3);else{let e=X.getRenderPose(1);q.throwWeapon(Jf,e.x,e.y,e.z,n,r,i),Y.playWhoosh(!0,.7),J.addKick(.06,-.05)}}if(rm.consumeBuffer(`lightAttack`)){if(Id.heldProp){let e=X.getRenderPose(1);Id.throwHeld(e.x,e.y,e.z,n,r,i),Y.playWhoosh(!0,.3),J.addKick(.05,0)}else!q.isActive&&Yf===`IDLE`&&!sp&&(sp=!0,op=0,cp=0,lp=!1)}if(sp){let t=Il[Jf].light,n=Il[Jf].lightCombo;if(Zf=n[Qf%n.length],Xf=`light`,rm.isLeftMouseDown){if(op+=e,op>=t.chargeMinHold){Yf=`CHARGING`;let e=t.chargeMaxTime/Ef(),n=(op-t.chargeMinHold)/e;cp=Math.max(0,Math.min(1,n)),cp>=1&&!lp&&(lp=!0,Y.playChargeReady(),J.addFovPunch(-3))}}else{rm.consumeBuffer(`lightRelease`);let e=Yf===`CHARGING`?Math.max(.2,cp):0;sp=!1,op=0,im(`light`,e)}}else rm.consumeBuffer(`lightRelease`);if(rm.consumeBuffer(`heavyAttack`)&&!Id.heldProp&&!hf&&(!X.isGrounded&&X.wallJumpEmpowered&&!X.isAerialDiving&&!q.isActive?X.triggerAerialDive(a,s)&&(Yf=`IDLE`,sp=!1,cp=0,Y.playWhoosh(!0,1),J.addFovPunch(-6)):!q.isActive&&Yf===`IDLE`&&!sp&&ap<=0&&im(`heavy`,0)),Zd===`hub`){let e=Zp(),t=sm(a,s);rm.consumeBuffer(`interact`)&&(t&&!Id.heldProp?um(t):e&&(e.id===`armory`?Jp():e.id===`skills`?Up():e.id===`bar`?Xp():e.id===`range_console`?Gp():e.id===`vending`?Pf>=15?(Pf-=15,Ff=Math.min(wf()+30,Math.max(wf()+30,Ff+45)),Y.playSnap(),Y.playChargeReady(),$(`喝下飲料：滿血並附帶 +30 護盾`,1.4)):(Y.playWallClank(),$(`金幣不足（需要 15G）`,1)):e.id===`mission_gate`&&Kp())),rm.consumeBuffer(`toggleDoor`)&&(Uf=!Uf)}else{let e=sm(a,s),t=X.getRenderPose(1),o=Id.findGrabbable(t.x,t.y,t.z,n,r,i),c=Math.hypot(X.x,X.z-Ql)<6;rm.consumeBuffer(`grabProp`)&&(Id.heldProp?(Id.drop(jd,X.x,X.z,a,s),jp()):o&&(Id.grab(o,jd),jp())),rm.consumeBuffer(`interact`)&&(e&&!Id.heldProp?um(e):c&&(Gf=!Gf)),rm.consumeBuffer(`toggleDoor`)&&(Gf=!Gf)}}if(Yf!==`IDLE`&&Yf!==`CHARGING`){let t=Il[Jf][Xf];if(ep-=e*(sf>0?1.18:1),Yf===`WINDUP`)ep<=0&&am();else if(Yf===`ACTIVE`){let e=1-Math.max(0,ep)/Math.max(.001,tp),n=pm(e);if(n!==`CLANK`&&Xf===`heavy`&&!ip&&e>=.8){ip=!0;let e=Math.hypot(a,s)||1;om(a/e,s/e)}n===`CLANK`?(np=e,Yf=`RECOIL`,tp=Math.max(.24,t.recoilDuration),ep=tp,cp=0):n===`HIT`&&!t.ignoreRecoil?(np=e,Yf=`CLEAVE`,tp=t.recoilDuration*(.92+rp*.42),ep=tp,cp=0):ep<=0&&(Yf=`RECOVERY`,tp=t.recovery,ep=t.recovery,cp=0)}else(Yf===`CLEAVE`||Yf===`RECOIL`||Yf===`RECOVERY`)&&ep<=0&&(Yf=`IDLE`,cp=0)}if(Zd===`hub`){!Vf&&X.z<9.6&&(Vf=!0,Y.playWallClank(),$(`圓形艙室已封閉`,1.1));let t=+!Vf;if(Hf>t?Hf=Math.max(t,Hf-1.6*e):Hf<t&&(Hf=Math.min(t,Hf+1.6*e)),jd.setBoxSolid(`hub-pod-door`,Hf<.45),Pd.updatePodDoor(Hf),Uf&&Wf<1?Wf=Math.min(1,Wf+1.55*e):!Uf&&Wf>0&&(Wf=Math.max(0,Wf-1.55*e)),jd.setBoxSolid(`hub-gate`,Wf<.75),Pd.updateMissionGate(Wf,Uf),Wf>.75&&X.z<Ml.gateZ-1.5){Lp(tu===`random`?void 0:tu,1);return}if(Z.length>0){let t=X.x<-11;!xf&&t&&Ld.update(e,X.x,X.z,X.yaw,Z,Md);for(let n of Z)!xf&&!t&&n.isAlerted&&(n.targetX=n.spawnX,n.targetZ=n.spawnZ),n.update(e,jd,Md,Ld,t?X.x:-24,t?X.z:2.5,Z,tm,nm,mm);Qp()}}else{Ld.update(e,X.x,X.z,X.yaw,Z,Md,{onEvolutionStarted:(e,t)=>{Y.playLightning(!1),J.addShake(.18),$(t?`終局警訊：殘存實驗體正在緊急突變，快攔截！`:`遠處有實驗體正在逃跑突變，快突圍攔截！`,2.2)},onEliteSurgeStarted:()=>{$(`變異體倒下，外圍敵人衝進來了！`,1.45)},onSearchSpreadStarted:()=>{$(`敵群散開搜索中`,1.4)},onEncircleStarted:()=>{$(`敵群展開包圍`,1.4)},onEndgameHuntStarted:()=>{Y.playWhoosh(!0,.8),$(`殘敵主動追獵`,1.6)}});for(let t of Z)t.update(e,jd,Md,Ld,X.x,X.z,Z,tm,nm,mm,zd,(e,t)=>{K.spawnBloodFountain(e,.22,t,0,.65,0,5,2.2,.4)});for(let e=Z.length-1;e>=0;e--){let t=Z[e];if(!t.isAlive||!t.readyToMutate)continue;let n=t.x,r=t.z,i=t.facingYaw;t.kill(),Z.splice(e,1);let a=m($l).hpScale,s=new o(`elite-mutated-${++nu}`,`elite`,n,r,i,0,`standard`,`mutant_blades`,a,$l);s.autoRespawn=!1,s.alert(),Z.push(s),Hd.push({x:n,y:.15,z:r,maxRadius:6.5,age:0,duration:.48,color:0xd946ef},{x:n,y:.25,z:r,maxRadius:4,age:0,duration:.34,color:4906624}),Mp(n,1.4,r,0xe879f9),Y.playAoESlam(),Y.playLightning(!0),J.addShake(.38),$(`突變完成！新的四臂變異體出現了`,2.1)}if(!eu&&Z.every(e=>!e.isAlive||e.archetype===`roller`)){eu=!0,Gf=!0;let e=kf(40+$l*14);Ff=Math.min(wf()+30,Math.max(Ff,Math.min(wf(),Ff+25))),$l>ef&&(ef=$l),Mf(),Y.playChargeReady(),$l<15?$l%3==0?(cf=.72,$(`清空｜+${e}G  +25HP｜詞條解鎖`,1.9)):$(`清空｜+${e}G  +25HP（再清 ${3-$l%3} 房選詞條）`,2):$(`第 15 關清空｜穿過北門結算`,2.4)}Qp(),Nd.updateVentLights(Ld.vents);let t=1.55;Gf&&Kf<1?Kf=Math.min(1,Kf+t*e):!Gf&&Kf>0&&(Kf=Math.max(0,Kf-t*e));let n=Kf<.75;if(jd.setBoxSolid(`main-door`,n),n!==qf&&(qf=n,jp()),Nd.updateDoorAnimation(Kf,Gf),Kf>.75&&X.z<Ql-2.6){if($l>=15){Pf+=150,Y.playChargeReady(),em(!0);return}Lp(void 0,$l+1);return}}let c=X.getRenderPose(1),l=Math.cos(X.yaw),d=-Math.sin(X.yaw);if(q.update(e,jd,Z,c.x+l*.4,c.y-.3,c.z+d*.4,(e,t,n,r)=>{let i=Math.round((r?Ll.returnDamage:Ll.outboundDamage)*Tf()),a=r?Ll.returnPull:Ll.knockback,o=e.applyDamage(i,Ll.stagger,t*a,n*a,r?.4:0,r,0,void 0,void 0,`physical`);Bf.damageDealt+=i,K.spawnHitBurst(e.x,e.y+1.2,e.z,t,n,r),Y.playMeatHit(!0,r?.5:.2),J.triggerHitstop(r?.05:.032),J.addShake(r?.22:.14),J.triggerHitmarker(.18),o.interruptedEvolution?(Pf+=25,Y.playCounter(),$(`飛錘打斷突變！+25G`,1.45)):o.countered?(Bf.counters++,Y.playCounter(),$(o.becameExecutable?`飛錘反擊！按 [E] 處決`:`飛錘反擊暈眩！`,1.05)):r&&$(`回錘重擊！`,.75),o.killed&&$p(e,t,n,e.archetype===`roller`?8:15,`NORMAL`)},()=>{Mp(q.x,q.y,q.z,0xfbbf24),Y.playWallClank(),J.addShake(.1)}),Zd===`arena`&&Id.update(e,jd,Z,c.x,c.y,c.z,n,r,i,e=>{if(e.enemy){let t=e.enemy.hasShield&&e.enemy.shieldIntact,r=e.enemy.applyDamage(42,95,n*9.5,i*9.5,1,!0,2.5,void 0,void 0,`physical`);Bf.damageDealt+=42,t&&!e.enemy.shieldIntact?K.spawnShieldShatter(e.x,e.y,e.z,n,i):K.spawnHitBurst(e.x,e.y,e.z,n,i,!0),Y.playAoESlam(),J.triggerHitstop(.075),J.addShake(.32),J.triggerHitmarker(),r.countered&&(Bf.counters++,Y.playCounter()),r.killed?$p(e.enemy,n,i,e.enemy.archetype===`roller`?8:20,`AOE`):r.becameExecutable&&$(`重物砸暈 — 按 [E] 處決`,1.2)}else Y.playMeatHit(!1,0),J.addShake(.1)})&&jp(),bm(e),Tm(e,n,r,i),q.state===`HOVER`&&Of(`ricochet_storm`)>0){uf+=e;for(let t of Z){if(!t.isAlive||t.isBeingExecuted)continue;let n=q.x-t.x,r=q.z-t.z,i=Math.hypot(n,r);i>.8&&i<=7.2&&(t.vx+=n/i*14*e,t.vz+=r/i*14*e)}uf>=.38&&(uf=0,Hd.push({x:q.x,y:Math.max(.2,q.y*.5),z:q.z,maxRadius:3.4,age:0,duration:.28,color:0xa855f7}))}if(Yf===`CHARGING`?(Lu.style.display=`block`,Ru.style.width=`${Math.round(cp*100)}%`,Ru.classList.toggle(`full`,cp>=.99)):Lu.style.display=`none`,af>0){bd.classList.remove(`hidden`);let e=Math.max(0,Math.min(100,rf/af*100));xd.style.width=`${e}%`,Sd.textContent=`護盾 ${Math.round(rf)} / ${af}`}else bd.classList.add(`hidden`);if(pf>0)wd.classList.remove(`hidden`),wd.style.borderColor=`#ef4444`,wd.textContent=`死神鐮刀 ${pf.toFixed(1)}s`;else if(ff){let e=u[ff];wd.classList.remove(`hidden`),wd.style.borderColor=e.hexStr,wd.textContent=`[G] ${e.name}`}else wd.classList.add(`hidden`);let f=wf(),h=Math.max(0,Math.min(100,Ff/f*100));if(Au.style.width=`${h}%`,Au.classList.toggle(`overheal`,Ff>f),ju.style.width=`${h}%`,Mu.textContent=`${Ff} / ${f}`,Nu.classList.toggle(`low-hp`,h<=35),!zf&&Ff>0&&h<=35){let e=Math.min(1,(35-h)/22);au.style.opacity=(.38+e*.52).toFixed(2),au.classList.toggle(`active`,h>20),au.classList.toggle(`critical`,h<=20)}else au.style.opacity=`0`,au.classList.remove(`active`,`critical`);Pu.textContent=`金幣 ${Pf}`,Fu.textContent=Zd===`hub`?`整備室  •  強化 Lv.${Cf.meleeLv+Cf.hpLv+Cf.chargeLv+Cf.spellLv}`:`擊殺 ${Bf.kills}  •  處決 ${Bf.executions}`;let g=Df(),_=kp(),v=mp.slice(0,g.boltMaxSlots).map(e=>e?`◆`:`◇`).join(``),y=pp===`snap_bolts`?_>0?`蜉蝣遺物 [${v}]`:vp>0?`蜉蝣遺物（裝填 ${vp.toFixed(1)}s）`:`蜉蝣遺物 [Q 喚出 ${g.boltMaxSlots} 枚]`:Cp?`雷霆擊 [硬控放電中]`:`雷霆擊 [Q 點按連鎖 / 長按硬控]`,b=pp===`chain_lightning`||yp<g.voltMaxEnergy-.5;Hu.style.display=b?`block`:`none`,Hu.classList.toggle(`channeling`,Cp);let x=Math.max(0,Math.min(100,yp/g.voltMaxEnergy*100));Gu.style.width=`${x}%`,Gu.classList.toggle(`overload`,g.voltVisualTier>=2||Cp),Uu.textContent=vf?`雷霆電能（無限）`:`雷霆電能`,Wu.textContent=`${Math.round(yp)} / ${g.voltMaxEnergy}`;let S=ap>0?`震地 ${ap.toFixed(1)}s`:`右鍵震地就緒`;if(Vu.textContent=`${q.isActive?`${Il[Jf].name} [投出中]`:`${Il[Jf].name} [${S}]`}   |   ${y}`,Zd===`hub`){let e=X.x<-11,t=_f?` [創造模式]`:``;ku.textContent=[`位置：${e?`試煉靶場（Lv.${bf}・${xf?`木樁`:`實戰`}）`:`整備室`}${t}  |  [K] 技能樹`,`強化：近戰 +${Cf.meleeLv*15}% | 血上限 ${f} | 蓄力 +${Cf.chargeLv*18}% | 能力 +${Cf.spellLv*20}%`,`大門：${Uf?`已開啟，直走進入關卡`:`關閉中，靠近按 E 選房`}`].join(`
`);let n=Q?null:sm(a,s),r=Zp();if(n){let e=Rd.resolveExecution(X,n,jd);Bu.className=`execute`,Bu.style.display=`block`,Bu.textContent=`[E] 處決：${zl[e].label}`}else r?(Bu.className=r.id===`mission_gate`?`combo`:``,Bu.style.display=`block`,Bu.textContent=r.id===`mission_gate`&&Uf?`大門已開（${tu===`random`?`三輪十五關推進`:p.find(e=>e.id===tu)?.name}）直走出擊  |  [E] 重選`:r.label):!X.isGrounded&&X.wallJumpEmpowered&&!X.isAerialDiving?(Bu.className=`combo`,Bu.style.display=`block`,Bu.textContent=Jf===`warhammer`?`⚡ 蹬牆充能！按 [右鍵] 試打撼地擊`:`⚡ 蹬牆充能！按 [右鍵] 試打空降旋斬`):Bu.style.display=`none`}else{let e=Ld.summary,t=e.tacticalMode===`ENDGAME_HUNT`?`終局追獵`:e.tacticalMode===`SEARCH_SPREAD`?`脫離視野・扇形搜房`:e.tacticalMode===`WIDE_ENCIRCLE`?`擴散包圍網`:e.tacticalMode===`ELITE_DUEL_YIELD`?`變異體單挑（外圍張網）`:e.tacticalMode===`ELITE_DOWN_SURGE`?`外圍合圍撲殺`:`接戰中`,o=e.evolvingProgress>0?`  |  突變進度 ${Math.round(e.evolvingProgress*100)}%`:``,l=e.alertedCount===0?e.unalertedCount===0?`區域已清空`:`未驚動（剩餘 ${e.unalertedCount} 隻）`:`${t}（前線 ${e.engagedCount}/3・外圍 ${e.perimeterCount}）${o}`;ku.textContent=[`第 ${m($l).round} 輪 (${m($l).roomInRound}/5・總 ${$l}/15)｜${Jl}（${Yl}）${_f?` [創造]`:``}`,`AI    : ${l}`,`動作：${Pl[Zf].label}${Yf===`CHARGING`?` 蓄力 ${Math.round(cp*100)}%`:``}  |  蹬牆跳：${X.wallJumpsLeft}/${X.maxWallJumps}`].join(`
`);let u=!Id.heldProp&&!Q?sm(a,s):null;if(Q)Q.crowdAmbush?(Bu.className=`execute`,Bu.style.display=`block`,Bu.textContent=`警戒：周圍敵人正在趁隙偷襲！`):(Bu.className=`combo`,Bu.style.display=`block`,Bu.textContent=`處決中：${zl[Q.type].label}`);else if(u){let e=Rd.resolveExecution(X,u,jd),t=lm(u,6.2)>=2?`（注意圍攻）`:``;Bu.className=`execute`,Bu.style.display=`block`,Bu.textContent=`[E] 處決：${zl[e].label} (+${zl[e].healAmount} HP)${t}`}else if(q.state===`HOVER`||q.state===`OUTBOUND`)Bu.className=`combo`,Bu.style.display=`block`,Bu.textContent=pp===`snap_bolts`?`聯動就緒：[Q] 射出蜉蝣遺物撞錘鎖敵  |  [中鍵] 召回`:`聯動就緒：[Q] 雷霆擊導電引爆  |  [中鍵] 召回`;else{Bu.className=``;let e=[],t=Id.findGrabbable(c.x,c.y,c.z,n,r,i);!X.isGrounded&&X.wallJumpEmpowered&&!X.isAerialDiving&&e.push(Jf===`warhammer`?`⚡ 蹬牆充能！按 [右鍵] 發動撼地擊${X.wallJumpChainCount>=2?`（二段強化）`:``}`:`⚡ 蹬牆充能！按 [右鍵] 發動空降旋斬${X.wallJumpChainCount>=2?`（二段強化）`:``}`),Id.heldProp?e.push(`[左鍵] 砸出去  |  [F] 放下`):t&&e.push(`[F] 拿起 ${Op(t.id)}`),Math.hypot(X.x,X.z-Ql)<6&&e.push(Gf?`穿過大門進入下一房`:`[E] 手動開啟北門`),!X.isGrounded&&X.wallJumpsLeft>0&&jd.findWallNormal(X.x,X.z,X.y,.9)&&e.push(`[空白鍵] 蹬牆跳（剩 ${X.wallJumpsLeft} 次）`),e.length>0?(Bu.style.display=`block`,Bu.textContent=e.join(`  |  `)):Bu.style.display=`none`}}},e=>{if(dp=0,fp=0,rm.isPointerLocked&&!Q&&!zf&&Qd===`none`){let{dx:e,dy:t}=rm.consumeMouseDelta();dp=e,fp=t,X.applyLook(e,t)}let t=Q?{x:X.x,y:X.y+X.eyeHeight,z:X.z,yaw:X.yaw,pitch:X.pitch,roll:X.roll,fov:X.fov}:X.getRenderPose(e),n=J.sampleCameraOffset();Ad.syncCamera(t.x+n.x,t.y+n.y,t.z,t.yaw+n.yaw,t.pitch+n.pitch,t.roll+n.roll,t.fov+n.fov);let r=Yf===`IDLE`||Yf===`CHARGING`||tp<=0?cp:1-Math.max(0,ep)/tp;Fd.update({weaponId:Jf,activeSpell:pp,meleePhase:Yf,attackKind:Xf,swingPattern:Zf,phaseProgress:r,impactActiveT:np,cleaveDepth:rp,chargeRatio:cp,isWeaponThrown:q.isActive,isHoldingProp:Id.heldProp!==null,isExecuting:Q!==null,execType:Q?Q.type:null,execWallSide:Q?Q.wallSide:-1,execProgress:Q?Math.min(1,Q.timer/Q.duration):0,boltSlotsActive:mp,snapAnimProgress:gp>0?1-gp/Rl.snap_bolts.snapDuration:0,lightningFlash:Ep,isLightningChanneling:Cp,voltVisualTier:Df().voltVisualTier,boltVenomActive:Df().poisonDpsPerStack>0,boltFrostActive:Df().slowFactor>0,geminiStarTier:Df().geminiStarTier,reaperScytheActive:pf>0,isAerialDiving:X.isAerialDiving,fieldCastMode:hf?hf.mode:null,fieldCastProgress:hf?Math.min(1,hf.timer/hf.duration):0,moveSpeed:X.speed,playerVy:X.vy,lookDX:dp,lookDY:fp,isSliding:X.state===`SLIDE`,dt:1/60}),K.syncEnemies(Z,t.x,t.z),K.syncThrownWeapon(q),K.syncProps(Id.props),K.syncFieldCards(df),K.syncSpecialFx(Gd,Kd),K.syncProjectilesAndFx(Bd,Vd,Hd,Ud,Wd),Ad.render()}).start();