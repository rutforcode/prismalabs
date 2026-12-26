// Reference calculations always use the reset values.
const examples = {
  optics: "Place a 6 cm arrow 36 cm from a convex lens with f = 12 cm. Then 1/v = 1/12 − 1/36, so v = 18 cm. The image is 3 cm tall and inverted. Switch to a concave mirror and it forms 18 cm in front of the mirror.",
  helix:
    "At 1.4 T and 4 C/kg, ω = 4 × 1.4 = 5.6 rad/s. A transverse speed of 2.6 m/s gives r = 2.6 / 5.6 ≈ 0.464 m.",
  wire: "At 5 cm from a 5 A wire, B = 2 × 10⁻⁷ × 5 / 0.05 = 20 µT. Doubling the distance halves the field.",
  capacitor:
    "With a vacuum gap of 4 mm and area of 60 cm², C ≈ 13.28 pF. At 20 V the stored charge CV is about 266 pC.",
  motor:
    "For 12 turns at 2 A and 0.5 T, the peak torque is 12 × 2 × 0.02 × 0.5 = 0.24 N·m.",
  induction:
    "At 0.5 Hz, ω = π rad/s. The peak EMF is 60 × 0.8 × 0.005 × π ≈ 0.754 V.",
  pinning:
    "At 77 K with Tc = 92 K the model is 15 K below its transition. The chosen gap rule gives 2.6 √(15/92) ≈ 1.05 cm. This is a teaching parameter, not a measured material property.",
  projectile:
    "At 20 m/s and 40°, R = 20² sin(80°) / 9.81 ≈ 40.16 m. Change the angle to 50° to confirm the same range.",
  pendulum:
    "For L = 2 m, the small-angle period is 2π √(2/9.81) ≈ 2.84 s. The bob returns to the same turning point after one period.",
  spring:
    "At full displacement, E = kA²/2 = 12 × 1²/2 = 6 J. At the centre this entire amount is kinetic energy.",
  atwood:
    "The imbalance is 0.5 kg out of a total 3.5 kg. The acceleration is 9.81 × 0.5 / 3.5 ≈ 1.40 m/s².",
  collision:
    "Initial momentum is 2 × 3 = 6 kg·m/s. After impact it is 2 × 1.1 + 1 × 3.8 = 6 kg·m/s, even though energy decreases.",
  orbit:
    "One solar mass and a semi-major axis of 1 AU give P = √(1³ / 1) = 1 year. At e = 0.48 the closest distance is 0.52 AU.",
  transverse:
    "One cycle advances 3 m. At 0.7 cycles per second the wave speed is 3 × 0.7 = 2.1 m/s.",
  standing:
    "For n = 3 and L = 10 m, λ = 20/3 m. The wave speed of 6 m/s gives f = 6 / (20/3) = 0.9 Hz.",
  beats:
    "At 3.0 Hz and 3.4 Hz the envelope peaks every 1 / 0.4 = 2.5 s. Four beats occur in ten seconds.",
  sound:
    "A 1 Hz source with 0.15 m displacement amplitude gives a peak particle speed of 2π × 1 × 0.15 ≈ 0.94 m/s.",
  ripple:
    "At the midpoint the paths are equal. In phase, the two 0.32 m amplitudes add to 0.64 m. A half-cycle delay cancels them.",
  polarization:
    "At 45°, cos² θ = 0.5. An incident intensity of 75 W/m² becomes 37.5 W/m².",
  refraction:
    "For air to glass at 45°, sin θ₂ = sin(45°) / 1.5. The refracted angle is approximately 28.1°.",
  lens: "With f = 10 cm and u = 30 cm, 1/v = 1/10 − 1/30 = 1/15. The 8 cm object forms an inverted image 4 cm high.",
  mirror:
    "At 2.5 m in front of the mirror the image is 2.5 m behind it. Object and image are 5 m apart.",
  slits:
    "At λ = 550 nm, L = 2 m and d = 0.3 mm, the fringe interval is 550 × 10⁻⁹ × 2 / 0.0003 ≈ 3.67 mm.",
  bragg:
    "For a spacing of 0.2 nm at 30°, the extra path is 2 × 0.2 × 0.5 = 0.2 nm. This equals one wavelength, giving a first-order maximum.",
  photoelectric:
    "A 380 nm photon has energy 1240 / 380 ≈ 3.26 eV. Subtract the 2.3 eV work function to get about 0.96 eV of kinetic energy.",
};
