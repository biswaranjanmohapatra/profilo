/** A mesh from the model that keeps the transform it was modelled with. */
export default function Part({ node, ...props }) {
  return <mesh geometry={node.geometry} position={node.position} quaternion={node.quaternion} scale={node.scale} {...props} />;
}
