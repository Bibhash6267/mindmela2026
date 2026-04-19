// ============================================
// 3D ANIMATED BACKGROUND
// ============================================

class Vector3 {
  constructor(x = 0, y = 0, z = 0) {
    this.x = x;
    this.y = y;
    this.z = z;
  }

  add(v) {
    return new Vector3(this.x + v.x, this.y + v.y, this.z + v.z);
  }

  rotate(angleX, angleY, angleZ) {
    // Rotate around X axis
    let cosX = Math.cos(angleX);
    let sinX = Math.sin(angleX);
    let y = this.y * cosX - this.z * sinX;
    let z = this.y * sinX + this.z * cosX;

    // Rotate around Y axis
    let cosY = Math.cos(angleY);
    let sinY = Math.sin(angleY);
    let x = this.x * cosY + z * sinY;
    z = -this.x * sinY + z * cosY;

    // Rotate around Z axis
    let cosZ = Math.cos(angleZ);
    let sinZ = Math.sin(angleZ);
    let xNew = x * cosZ - y * sinZ;
    y = x * sinZ + y * cosZ;

    return new Vector3(xNew, y, z);
  }

  project(scale = 300) {
    let scale2 = scale / (8 + this.z);
    return {
      x: this.x * scale2,
      y: this.y * scale2,
      z: this.z,
      scale: scale2
    };
  }
}

class Particle {
  constructor(x, y, z, vx, vy, vz, size, color) {
    this.pos = new Vector3(x, y, z);
    this.vel = new Vector3(vx, vy, vz);
    this.size = size;
    this.color = color;
    this.rotation = new Vector3(
      Math.random() * Math.PI,
      Math.random() * Math.PI,
      Math.random() * Math.PI
    );
    this.rotationSpeed = new Vector3(
      (Math.random() - 0.5) * 0.05,
      (Math.random() - 0.5) * 0.05,
      (Math.random() - 0.5) * 0.05
    );
  }

  update() {
    this.pos = this.pos.add(this.vel);
    this.rotation = this.rotation.add(this.rotationSpeed);

    // Bounce off boundaries
    const boundary = 15;
    if (Math.abs(this.pos.x) > boundary) this.vel.x *= -1;
    if (Math.abs(this.pos.y) > boundary) this.vel.y *= -1;
    if (Math.abs(this.pos.z) > boundary) this.vel.z *= -1;
  }

  draw(ctx, cameraAngle) {
    let rotated = this.pos.rotate(
      cameraAngle.x,
      cameraAngle.y,
      cameraAngle.z
    );
    let proj = rotated.project(300);

    if (proj.z > -8) {
      let opacity = Math.min(1, Math.max(0, (8 + proj.z) / 16));
      let c = this.color;
      ctx.fillStyle = `rgba(${c.r}, ${c.g}, ${c.b}, ${opacity})`;
      ctx.beginPath();
      ctx.arc(proj.x, proj.y, Math.max(1, this.size * proj.scale), 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

class Canvas3D {
  constructor() {
    this.canvas = document.getElementById('canvas3d');
    if (!this.canvas) return;

    this.ctx = this.canvas.getContext('2d');
    this.particles = [];
    this.cameraAngle = new Vector3(0, 0, 0);
    this.time = 0;

    this.resize();
    window.addEventListener('resize', () => this.resize());

    this.initParticles();
    this.animate();
  }

  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  initParticles() {
    const particleCount = 60;
    const colors = [
      { r: 79, g: 172, b: 254 },
      { r: 34, g: 197, b: 255 },
      { r: 99, g: 102, b: 241 },
      { r: 139, g: 92, b: 246 },
      { r: 236, g: 72, b: 153 }
    ];

    for (let i = 0; i < particleCount; i++) {
      const colorObj = colors[Math.floor(Math.random() * colors.length)];
      const particle = new Particle(
        (Math.random() - 0.5) * 20,
        (Math.random() - 0.5) * 20,
        (Math.random() - 0.5) * 20,
        (Math.random() - 0.5) * 0.1,
        (Math.random() - 0.5) * 0.1,
        (Math.random() - 0.5) * 0.1,
        Math.random() * 2.5 + 1,
        colorObj
      );
      this.particles.push(particle);
    }
  }

  animate = () => {
    // Clear canvas with minimal overlay so video remains visible
    this.ctx.fillStyle = 'rgba(15, 23, 42, 0.05)';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Setup canvas for 3D rendering
    this.ctx.save();
    this.ctx.translate(this.canvas.width / 2, this.canvas.height / 2);

    // Update camera angle for smooth rotation
    this.time += 0.005;
    this.cameraAngle.x = Math.sin(this.time * 0.5) * 0.3;
    this.cameraAngle.y = this.time * 0.3;
    this.cameraAngle.z = Math.cos(this.time * 0.3) * 0.2;

    // Update and draw particles
    this.particles.sort((a, b) => {
      let rotA = a.pos.rotate(
        this.cameraAngle.x,
        this.cameraAngle.y,
        this.cameraAngle.z
      );
      let rotB = b.pos.rotate(
        this.cameraAngle.x,
        this.cameraAngle.y,
        this.cameraAngle.z
      );
      return rotA.z - rotB.z;
    });

    for (let particle of this.particles) {
      particle.update();
      particle.draw(this.ctx, this.cameraAngle);
    }

    this.ctx.restore();
    requestAnimationFrame(this.animate);
  };
}

// Initialize 3D background when DOM is ready
window.addEventListener('DOMContentLoaded', () => {
  new Canvas3D();
});

/*
  Mind Mela: Registration form link
  -----------------------------
  To attach your own form, update the value below to your registration form URL.
  For example: "https://forms.gle/your-google-form-id"
*/

const registrationFormUrl = "https://example.com/your-form-link";

function setRegistrationLink() {
  const registerButton = document.getElementById("registerButton");
  const formLinkOutput = document.getElementById("formLink");

  if (!registerButton || !formLinkOutput) return;

  registerButton.href = registrationFormUrl;
  formLinkOutput.textContent = registrationFormUrl;
}

window.addEventListener("DOMContentLoaded", setRegistrationLink);
