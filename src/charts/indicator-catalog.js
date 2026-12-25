function layerCatalog() {
  const A2 = L(chartDisplayTimeFilter(charts[0][E2],p.birthTimeStatus)), J = dates[0], lotNames = names.slice(), X = A2.slice();
  appendLots(lotNames,X,birthTimeStatus(p.birthTimeStatus)==="Bilinmiyor"?null:lotSect(J,E2,+p.lon,+p.lat));
  return chartEngine.createIndicatorCatalog({A2,J,lotNames,X,names,glyph,range,checkedEphemeris,E2,siderealFlags:sid(),timeStatus:birthTimeStatus(p.birthTimeStatus),sw,p,houses,star,royal,behen,tlProfections,transitDate:dates[1],lotDisplayIndices,builtNames,userBodies,minorIds,uranianMinorStyle,minorInfo,skyPoint,prenatalLunarPhase:(j,t,r)=>prenatalLunarPhase(j,t,r,scan),long,starNames});
}

