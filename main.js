import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

class SeahorseScene {
    constructor() {
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / 400, 0.1, 1000);
        this.renderer = new THREE.WebGLRenderer({ 
            canvas: document.getElementById('seahorse-canvas'),
            alpha: true,
            antialias: true
        });
        
        this.seahorse = null;
        this.bubbles = [];
        this.colors = [0xff6b9d, 0x00d4ff, 0x4ecdc4, 0xfeca57, 0xff9ff3];
        this.currentColorIndex = 0;
        
        this.init();
        this.createSeahorse();
        this.createLights();
        this.createBubbles();
        this.animate();
    }
    
    init() {
        const canvas = document.getElementById('seahorse-canvas');
        const container = canvas.parentElement;
        
        this.renderer.setSize(container.clientWidth, container.clientHeight);
        this.renderer.setClearColor(0x000000, 0);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        
        this.camera.position.set(0, 0, 5);
        
        // Controls
        this.controls = new OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.05;
        this.controls.enableZoom = false;
        this.controls.maxPolarAngle = Math.PI / 2;
        this.controls.minPolarAngle = Math.PI / 4;
        
        // Resize handler
        window.addEventListener('resize', () => this.onResize());
    }
    
    createSeahorse() {
        const group = new THREE.Group();
        
        // Body
        const bodyGeometry = new THREE.CylinderGeometry(0.3, 0.5, 2, 8);
        const bodyMaterial = new THREE.MeshPhongMaterial({ 
            color: this.colors[this.currentColorIndex],
            shininess: 100
        });
        const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
        body.rotation.z = Math.PI / 2;
        body.castShadow = true;
        group.add(body);
        
        // Head
        const headGeometry = new THREE.SphereGeometry(0.4, 8, 8);
        const head = new THREE.Mesh(headGeometry, bodyMaterial);
        head.position.set(1.2, 0, 0);
        head.scale.set(1, 1.2, 0.8);
        head.castShadow = true;
        group.add(head);
        
        // Snout
        const snoutGeometry = new THREE.ConeGeometry(0.1, 0.5, 6);
        const snout = new THREE.Mesh(snoutGeometry, bodyMaterial);
        snout.position.set(1.6, 0, 0);
        snout.rotation.z = -Math.PI / 2;
        group.add(snout);
        
        // Crown
        const crownGeometry = new THREE.ConeGeometry(0.2, 0.4, 6);
        const crown = new THREE.Mesh(crownGeometry, bodyMaterial);
        crown.position.set(1.2, 0.4, 0);
        crown.rotation.z = -Math.PI / 6;
        group.add(crown);
        
        // Tail
        const tailGeometry = new THREE.TorusGeometry(0.8, 0.15, 4, 8, Math.PI);
        const tail = new THREE.Mesh(tailGeometry, bodyMaterial);
        tail.position.set(-1.5, 0, 0);
        tail.rotation.z = Math.PI / 2;
        tail.castShadow = true;
        group.add(tail);
        
        // Fins
        const finGeometry = new THREE.ConeGeometry(0.3, 0.6, 4);
        const topFin = new THREE.Mesh(finGeometry, bodyMaterial);
        topFin.position.set(0, 0.5, 0);
        topFin.rotation.z = -Math.PI / 6;
        group.add(topFin);
        
        const bottomFin = new THREE.Mesh(finGeometry, bodyMaterial);
        bottomFin.position.set(0, -0.5, 0);
        bottomFin.rotation.z = Math.PI / 6;
        group.add(bottomFin);
        
        // Eyes
        const eyeGeometry = new THREE.SphereGeometry(0.08, 8, 8);
        const eyeMaterial = new THREE.MeshPhongMaterial({ color: 0x000000 });
        
        const leftEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
        leftEye.position.set(1.4, 0.2, 0.2);
        group.add(leftEye);
        
        const rightEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
        rightEye.position.set(1.4, 0.2, -0.2);
        group.add(rightEye);
        
        this.seahorse = group;
        this.seahorseBody = body;
        this.seahorseMaterial = bodyMaterial;
        this.scene.add(this.seahorse);
    }
    
    createLights() {
        // Ambient light
        const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
        this.scene.add(ambientLight);
        
        // Directional light
        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight.position.set(5, 5, 5);
        directionalLight.castShadow = true;
        directionalLight.shadow.mapSize.width = 2048;
        directionalLight.shadow.mapSize.height = 2048;
        this.scene.add(directionalLight);
        
        // Point light for glow
        const pointLight = new THREE.PointLight(0x00d4ff, 0.5, 10);
        pointLight.position.set(0, 0, 3);
        this.scene.add(pointLight);
    }
    
    createBubbles() {
        const bubbleGeometry = new THREE.SphereGeometry(0.05, 8, 8);
        const bubbleMaterial = new THREE.MeshPhongMaterial({ 
            color: 0xffffff,
            transparent: true,
            opacity: 0.6
        });
        
        for (let i = 0; i < 20; i++) {
            const bubble = new THREE.Mesh(bubbleGeometry, bubbleMaterial);
            bubble.position.set(
                (Math.random() - 0.5) * 10,
                -3,
                (Math.random() - 0.5) * 5
            );
            bubble.userData = {
                speed: Math.random() * 0.02 + 0.01,
                wobble: Math.random() * 0.02
            };
            this.bubbles.push(bubble);
            this.scene.add(bubble);
        }
    }
    
    animateSeahorse() {
        if (!this.seahorse) return;
        
        const time = Date.now() * 0.001;
        this.seahorse.rotation.y = Math.sin(time) * 0.1;
        this.seahorse.position.y = Math.sin(time * 2) * 0.1;
        
        // Animate tail
        const tail = this.seahorse.children[4];
        if (tail) {
            tail.rotation.x = Math.sin(time * 3) * 0.2;
        }
    }
    
    animateBubbles() {
        this.bubbles.forEach(bubble => {
            bubble.position.y += bubble.userData.speed;
            bubble.position.x += Math.sin(Date.now() * 0.001 + bubble.position.y) * bubble.userData.wobble;
            
            if (bubble.position.y > 5) {
                bubble.position.y = -3;
                bubble.position.x = (Math.random() - 0.5) * 10;
            }
        });
    }
    
    changeColor() {
        this.currentColorIndex = (this.currentColorIndex + 1) % this.colors.length;
        this.seahorseMaterial.color.setHex(this.colors[this.currentColorIndex]);
    }
    
    addBubbles() {
        // Reset bubbles with new positions
        this.bubbles.forEach(bubble => {
            bubble.position.set(
                (Math.random() - 0.5) * 10,
                -3,
                (Math.random() - 0.5) * 5
            );
        });
    }
    
    animate() {
        requestAnimationFrame(() => this.animate());
        
        this.animateSeahorse();
        this.animateBubbles();
        this.controls.update();
        
        this.renderer.render(this.scene, this.camera);
    }
    
    onResize() {
        const canvas = document.getElementById('seahorse-canvas');
        const container = canvas.parentElement;
        
        this.camera.aspect = container.clientWidth / container.clientHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(container.clientWidth, container.clientHeight);
    }
}

// Initialize scene
let seahorseScene;
document.addEventListener('DOMContentLoaded', () => {
    seahorseScene = new SeahorseScene();
    
    // Button handlers
    document.getElementById('animate-btn').addEventListener('click', () => {
        // Add a little wobble animation
        if (seahorseScene.seahorse) {
            const originalY = seahorseScene.seahorse.position.y;
            let wobbleCount = 0;
            const wobbleInterval = setInterval(() => {
                wobbleCount++;
                seahorseScene.seahorse.position.y = originalY + Math.sin(wobbleCount * 0.3) * 0.3;
                if (wobbleCount > 20) {
                    clearInterval(wobbleInterval);
                    seahorseScene.seahorse.position.y = originalY;
                }
            }, 50);
        }
    });
    
    document.getElementById('color-btn').addEventListener('click', () => {
        seahorseScene.changeColor();
    });
    
    document.getElementById('bubble-btn').addEventListener('click', () => {
        seahorseScene.addBubbles();
    });
    
    // Petition signature counter
    let signatureCount = 2847;
    document.getElementById('sign-btn').addEventListener('click', () => {
        signatureCount += Math.floor(Math.random() * 50) + 1;
        document.getElementById('signature-count').textContent = signatureCount.toLocaleString();
        
        // Visual feedback
        const btn = document.getElementById('sign-btn');
        btn.textContent = '✅ Signed!';
        btn.style.background = '#4ecdc4';
        setTimeout(() => {
            btn.textContent = '🖊️ Sign Petition';
            btn.style.background = '';
        }, 2000);
    });
});

