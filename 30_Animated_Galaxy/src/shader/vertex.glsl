uniform float uSize;
uniform float uTime;

attribute float aScale;
attribute vec3 aRandomness;

varying vec3 vColor;

void main() {
  // Position
  vec4 modelPosition = modelMatrix * vec4(position, 1.0);

  //Angle
  float angle = atan(modelPosition.x, modelPosition.z);
  float distanceOfCenter = length(modelPosition.xz);
  float angleOffset = (1.0 / distanceOfCenter) * uTime * 0.2;

  // Spin
  angle += angleOffset;
  modelPosition.x = cos(angle) * distanceOfCenter;
  modelPosition.z = sin(angle) * distanceOfCenter;

  // Randomness
  // modelPosition.x += aRandomness.x;
  // modelPosition.y += aRandomness.y;
  // modelPosition.z += aRandomness.z;
  modelPosition.xyz += aRandomness;

  vec4 viewPosition = viewMatrix * modelPosition;
  vec4 projectedPosition = projectionMatrix * viewPosition;


  gl_Position = projectedPosition;

  // Size
  gl_PointSize = uSize * aScale;
  gl_PointSize *= ( 1.0 / - viewPosition.z );

  // Color
  vColor = color;
}