import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";

function Dohyo() {
  return (
    <>
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[4.55, 4.55, 0.2, 64]} />
        <meshStandardMaterial color="#8a6f4d" />
      </mesh>

      <mesh position={[-0.5, 0.11, 0]}>
        <boxGeometry args={[0.1, 0.02, 1]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>

      <mesh position={[0.5, 0.11, 0]}>
        <boxGeometry args={[0.1, 0.02, 1]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
    </>
  );
}

function Ground() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.11, 0]}>
      <planeGeometry args={[50, 50]} />
      <meshStandardMaterial color="#333333" />
    </mesh>
  );
}

export default function App() {
  return (
    <Canvas camera={{ position: [0, 6, 10], fov: 50 }}>
      <color attach="background" args={["#000000"]} />
      <ambientLight intensity={1.5} />
      <directionalLight position={[5, 10, 5]} intensity={2} />
      <Ground />
      <Dohyo />
      <OrbitControls />
    </Canvas>
  );
}
