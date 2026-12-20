// The route is traversed clockwise from the west gate. Coordinates are in
// half-tile units. The two poles are shared by the north and south streets.
(function (root) {
  'use strict';
  function circuit(north, south) {
    const points=[];
    for(const [arc,sign] of [[north,-1],[south,1]]){
      const span=arc[10][0]*2;
      for(let i=0;i<20;i++){
        const [a,b]=arc[Math.min(i,20-i)];
        const x=i>10?span-a:a;
        points.push({x:sign===1?span-x:x,y:b?b*sign:0});
      }
    }
    return points;
  }
  const avenue=Array.from({length:11},(_,i)=>[i,i]);
  // The shortcuts run below the second terrace and above the desert spur.
  const terraces=[[0,0],[1,1.7],[2,3.4],[3,5.1],[5,5.1],
    [6,7.4],[7,9.7],[8,12],[10,12],[12,12],[13,14.3]];
  const spur=[[0,0],[1,1.3],[2,2.6],[3,3.9],[4,5.2],
    [5,7.5],[6,9.8],[8,9.8],[10,9.8],[11,8.4],[13,8.4]];
  // Two lobes linked by a narrow waist. The four train stations sit at
  // the outermost points of the flowering loops.
  const petals=[[0,0],[1,2.2],[2,4.5],[3,6.5],[4.4,8],[6.4,8.5],
    [8.4,8],[9.8,6.5],[10.8,4.5],[11.8,3],[13.8,3]];
  const routes={paris:circuit(avenue,avenue),egypt:circuit(terraces,spur),japan:circuit(petals,petals)};
  if(typeof module==='object'&&module.exports)module.exports=routes;
  else root.TourRoutes=routes;
})(globalThis);
