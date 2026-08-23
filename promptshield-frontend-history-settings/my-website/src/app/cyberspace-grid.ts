import { Component, ElementRef, HostListener, OnDestroy, AfterViewInit, ViewChild, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

interface FloatingParticle {
  x: number;
  y: number;
  size: number;
  alpha: number;
  vx: number;
  vy: number;
}

@Component({
  selector: 'app-cyberspace-grid',
  standalone: true,
  template: `<canvas #gridCanvas class="landscape-canvas"></canvas>`,
  styles: [`
    :host {
      display: block;
      width: 100%;
      height: 100%;
      position: absolute;
      top: 0;
      left: 0;
      z-index: 0;
      overflow: hidden;
      background: #000000;
    }
    .landscape-canvas {
      display: block;
      width: 100%;
      height: 100%;
    }
  `]
})
export class CyberspaceGridComponent implements AfterViewInit, OnDestroy {
  @ViewChild('gridCanvas') canvasRef!: ElementRef<HTMLCanvasElement>;
  
  private ctx!: CanvasRenderingContext2D;
  private animationFrameId?: number;
  private isBrowser = false;
  
  // Floating background particles
  private particles: FloatingParticle[] = [];
  private numParticles = 75;
  
  // Grid parameters - dense grid to match user image
  private cols = 38;
  private rows = 28;
  private spacingX = 55;
  private spacingZ = 55;
  private scrollOffset = 0;
  private scrollSpeed = 0.6;
  private time = 0;
  
  // Camera parameters - adjusted for low-angle perspective looking down the corridor
  private cameraY = -140; // vertical camera height above grid
  private fov = 420; // field of view/zoom factor

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  ngAfterViewInit() {
    if (this.isBrowser) {
      const canvas = this.canvasRef.nativeElement;
      this.ctx = canvas.getContext('2d')!;
      this.resizeCanvas();
      this.animate();
    }
  }

  ngOnDestroy() {
    if (this.isBrowser && this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
    }
  }

  @HostListener('window:resize')
  onResize() {
    if (this.isBrowser) {
      this.resizeCanvas();
    }
  }

  private resizeCanvas() {
    const canvas = this.canvasRef.nativeElement;
    if (canvas) {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
      this.initParticles();
    }
  }

  private initParticles() {
    const canvas = this.canvasRef.nativeElement;
    if (!canvas) return;
    const w = canvas.width;
    const h = canvas.height;
    this.particles = [];
    for (let i = 0; i < this.numParticles; i++) {
      this.particles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        size: Math.random() * 1.6 + 0.4,
        alpha: Math.random() * 0.16 + 0.04, // Very low opacity blue (4% to 20%)
        vx: (Math.random() - 0.5) * 0.12, // Float slowly horizontally
        vy: -(Math.random() * 0.1 + 0.05) // Float slowly vertically upward
      });
    }
  }

  // Get height at 3D grid coordinate (x, z)
  private getHeight(x: number, z: number, time: number): number {
    const maxDepth = this.rows * this.spacingZ;
    // Normalize z to [0, 1] range
    const zRatio = Math.max(0, Math.min(1, z / maxDepth));
    
    // Scale wave amplitude dynamically based on depth:
    // Background mountains are extremely tall (scale of ~3.15), foreground waves are flatter (scale of ~0.35)
    const heightScale = Math.pow(zRatio, 1.25) * 2.8 + 0.35;
    
    // Base waves - significantly increased amplitudes for dramatic, towering mountain ranges
    const wave1 = Math.sin(x * 0.003 + time * 0.6) * Math.cos(z * 0.004 - time * 0.5) * 220;
    const wave2 = Math.cos(x * 0.007 - time * 0.4) * Math.sin(z * 0.006 + time * 0.3) * 60;
    
    return -(wave1 + wave2) * heightScale;
  }

  private animate = () => {
    this.time += 0.006;
    this.scrollOffset = (this.scrollOffset + this.scrollSpeed) % this.spacingZ;
    this.draw();
    this.animationFrameId = requestAnimationFrame(this.animate);
  };

  private draw() {
    const canvas = this.canvasRef.nativeElement;
    const ctx = this.ctx;
    const w = canvas.width;
    const h = canvas.height;

    // Pitch black background clearing - no background glow or stars
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, w, h);

    // Update and draw floating blue particles in background
    for (const p of this.particles) {
      p.x += p.vx;
      p.y += p.vy;

      // Wrap-around screen bounds
      if (p.x < 0) p.x = w;
      if (p.x > w) p.x = 0;
      if (p.y < 0) p.y = h;
      if (p.y > h) p.y = 0;

      ctx.fillStyle = `rgba(0, 195, 255, ${p.alpha})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }

    const projectedGrid: { x: number; y: number; scale: number; valid: boolean }[][] = [];

    // Calculate grid vertices projected to 2D
    for (let r = 0; r <= this.rows; r++) {
      projectedGrid[r] = [];
      // Calculate depth coordinate (z) - smaller index means further away
      const z3d = (this.rows - r) * this.spacingZ - this.scrollOffset;

      for (let c = 0; c <= this.cols; c++) {
        const x3d = (c - this.cols / 2) * this.spacingX;
        const y3d = this.getHeight(x3d, z3d, this.time);

        // Simple perspective projection
        // We add an offset to z3d to keep it in front of camera (z > 0)
        const zProj = z3d + 130;
        
        if (zProj > 10) {
          const scale = this.fov / zProj;
          const screenX = w / 2 + x3d * scale;
          // Position grid horizon at 60% of screen height
          const screenY = h * 0.60 + (y3d - this.cameraY) * scale;
          
          projectedGrid[r].push({
            x: screenX,
            y: screenY,
            scale: scale,
            valid: true // Always project points as valid to avoid breaking grid line paths at screen boundaries
          });
        } else {
          projectedGrid[r].push({ x: 0, y: 0, scale: 0, valid: false });
        }
      }
    }

    // Render the grid using the Painter's Algorithm on quad strips.
    // This allows foreground waves to block out background waves, creating distinct "layers".
    for (let r = 0; r < this.rows; r++) {
      const depthRatio = r / this.rows;
      const nextDepthRatio = (r + 1) / this.rows;
      
      const alpha = Math.pow(depthRatio, 2.2) * 0.70 + 0.05;
      const thickness = Math.max(0.4, depthRatio * 1.5);
      
      const nextAlpha = Math.pow(nextDepthRatio, 2.2) * 0.70 + 0.05;
      const nextThickness = Math.max(0.4, nextDepthRatio * 1.5);

      // 1. Fill the quads of this row strip with solid black to mask background lines
      ctx.fillStyle = '#000000';
      for (let c = 0; c < this.cols; c++) {
        const p1 = projectedGrid[r][c];
        const p2 = projectedGrid[r][c + 1];
        const p3 = projectedGrid[r + 1][c + 1];
        const p4 = projectedGrid[r + 1][c];

        if (p1.valid && p2.valid && p3.valid && p4.valid) {
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.lineTo(p3.x, p3.y);
          ctx.lineTo(p4.x, p4.y);
          ctx.closePath();
          ctx.fill();
        }
      }

      // 2. Stroke the horizontal line at row r
      ctx.beginPath();
      ctx.strokeStyle = `rgba(0, 195, 255, ${alpha})`;
      ctx.lineWidth = thickness;
      let drawingHorizontal = false;
      for (let c = 0; c <= this.cols; c++) {
        const p = projectedGrid[r][c];
        if (p.valid) {
          if (!drawingHorizontal) {
            ctx.moveTo(p.x, p.y);
            drawingHorizontal = true;
          } else {
            ctx.lineTo(p.x, p.y);
          }
        } else {
          if (drawingHorizontal) {
            ctx.stroke();
            ctx.beginPath();
            drawingHorizontal = false;
          }
        }
      }
      if (drawingHorizontal) {
        ctx.stroke();
      }

      // 3. Stroke the longitudinal lines connecting row r to row r+1
      for (let c = 0; c <= this.cols; c++) {
        const p1 = projectedGrid[r][c];
        const p2 = projectedGrid[r + 1][c];
        
        if (p1.valid && p2.valid) {
          ctx.beginPath();
          ctx.strokeStyle = `rgba(0, 195, 255, ${nextAlpha})`;
          ctx.lineWidth = nextThickness;
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
        }
      }
    }

    // 4. Stroke the very last horizontal line (closest to camera, r = rows)
    const finalR = this.rows;
    ctx.beginPath();
    ctx.strokeStyle = `rgba(0, 195, 255, 0.85)`;
    ctx.lineWidth = 1.6;
    let drawingFinal = false;
    for (let c = 0; c <= this.cols; c++) {
      const p = projectedGrid[finalR][c];
      if (p.valid) {
        if (!drawingFinal) {
          ctx.moveTo(p.x, p.y);
          drawingFinal = true;
        } else {
          ctx.lineTo(p.x, p.y);
        }
      }
    }
    if (drawingFinal) {
      ctx.stroke();
    }
  }
}
