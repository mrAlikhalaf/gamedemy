// The list of three.js parts the live scenes use. Rebuild src/vendor/three-<version>.min.js with:
//   npm i three esbuild && npx esbuild tools/three-entry.js --bundle --minify --format=esm --target=es2019 --outfile=src/vendor/three-<version>.min.js
// Only what the Gamedemy scenes use: esbuild drops the rest of three.js (tree shaking).
export {
  Scene, PerspectiveCamera, OrthographicCamera, WebGLRenderer, Color, Fog, Group, Mesh, LineSegments, Line, Points,
  BoxGeometry, SphereGeometry, CylinderGeometry, ConeGeometry, PlaneGeometry, IcosahedronGeometry, CapsuleGeometry, TorusGeometry, CircleGeometry,
  BufferGeometry, BufferAttribute, Float32BufferAttribute, EdgesGeometry, WireframeGeometry,
  MeshStandardMaterial, MeshBasicMaterial, MeshNormalMaterial, MeshLambertMaterial, LineBasicMaterial, LineDashedMaterial, PointsMaterial, ShadowMaterial,
  AmbientLight, DirectionalLight, HemisphereLight, PointLight, SpotLight,
  Vector2, Vector3, Quaternion, Euler, Matrix4, Box3, Raycaster, Clock, MathUtils,
  CanvasTexture, DataTexture, Texture, RepeatWrapping, NearestFilter, LinearFilter, SRGBColorSpace, DoubleSide, FrontSide, BackSide,
  PCFShadowMap, EquirectangularReflectionMapping, AdditiveBlending, ACESFilmicToneMapping, NoToneMapping, CameraHelper, ArrowHelper, GridHelper, AxesHelper, SkeletonHelper,
  Bone, Skeleton, SkinnedMesh, Uint16BufferAttribute, AnimationMixer, AnimationClip, VectorKeyframeTrack, QuaternionKeyframeTrack, LoopRepeat,
  InstancedMesh, Object3D, LOD, Sprite, SpriteMaterial
} from 'three';
export { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
