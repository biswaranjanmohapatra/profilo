import Part from './Part.jsx';

/** Lower half of the laptop without its keys. The floor stops the page from shining through the gaps around keyboard and trackpad. */
export default function Case({ nodes, get }) {
  return (
    <>
      <mesh position={[0, 0.02, 0.07]} rotation-x={-Math.PI / 2} material={get('rubber')}>
        <planeGeometry args={[3, 1.98]} />
      </mesh>
      <Part node={nodes.topcase} material={get('deck')} castShadow receiveShadow />
      <Part node={nodes.trackpad} material={get('pad')} receiveShadow />
      <Part node={nodes.well} material={get('well')} receiveShadow />
      <Part node={nodes.scissors} material={get('scissor')} />
    </>
  );
}
