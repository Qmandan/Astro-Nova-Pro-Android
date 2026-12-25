import {__toESM} from '../data/module-helpers.mjs';
import {land_110m_default} from '../data/tables.mjs';
import {require_bav, require_shadbala, require_varga} from './vendor.mjs';

var import_varga = __toESM(require_varga());
var import_shadbala = __toESM(require_shadbala());
var import_bav = __toESM(require_bav());
function identity_default(x) {
  return x;
}
function transform_default(transform) {
  if (transform == null) return identity_default;
  var x0, y0, kx = transform.scale[0], ky = transform.scale[1], dx = transform.translate[0], dy = transform.translate[1];
  return function(input, i2) {
    if (!i2) x0 = y0 = 0;
    var j = 2, n2 = input.length, output = new Array(n2);
    output[0] = (x0 += input[0]) * kx + dx;
    output[1] = (y0 += input[1]) * ky + dy;
    while (j < n2) output[j] = input[j], ++j;
    return output;
  };
}
function reverse_default(array, n2) {
  var t2, j = array.length, i2 = j - n2;
  while (i2 < --j) t2 = array[i2], array[i2++] = array[j], array[j] = t2;
}
function feature_default(topology, o2) {
  if (typeof o2 === "string") o2 = topology.objects[o2];
  return o2.type === "GeometryCollection" ? { type: "FeatureCollection", features: o2.geometries.map(function(o22) {
    return feature(topology, o22);
  }) } : feature(topology, o2);
}
function feature(topology, o2) {
  var id = o2.id, bbox = o2.bbox, properties = o2.properties == null ? {} : o2.properties, geometry = object(topology, o2);
  return id == null && bbox == null ? { type: "Feature", properties, geometry } : bbox == null ? { type: "Feature", id, properties, geometry } : { type: "Feature", id, bbox, properties, geometry };
}
function object(topology, o2) {
  var transformPoint = transform_default(topology.transform), arcs = topology.arcs;
  function arc(i2, points) {
    if (points.length) points.pop();
    for (var a2 = arcs[i2 < 0 ? ~i2 : i2], k = 0, n2 = a2.length; k < n2; ++k) {
      points.push(transformPoint(a2[k], k));
    }
    if (i2 < 0) reverse_default(points, n2);
  }
  function point2(p2) {
    return transformPoint(p2);
  }
  function line(arcs2) {
    var points = [];
    for (var i2 = 0, n2 = arcs2.length; i2 < n2; ++i2) arc(arcs2[i2], points);
    if (points.length < 2) points.push(points[0]);
    return points;
  }
  function ring(arcs2) {
    var points = line(arcs2);
    while (points.length < 4) points.push(points[0]);
    return points;
  }
  function polygon(arcs2) {
    return arcs2.map(ring);
  }
  function geometry(o22) {
    var type = o22.type, coordinates;
    switch (type) {
      case "GeometryCollection":
        return { type, geometries: o22.geometries.map(geometry) };
      case "Point":
        coordinates = point2(o22.coordinates);
        break;
      case "MultiPoint":
        coordinates = o22.coordinates.map(point2);
        break;
      case "LineString":
        coordinates = line(o22.arcs);
        break;
      case "MultiLineString":
        coordinates = o22.arcs.map(line);
        break;
      case "Polygon":
        coordinates = polygon(o22.arcs);
        break;
      case "MultiPolygon":
        coordinates = o22.arcs.map(polygon);
        break;
      default:
        return null;
    }
    return { type, coordinates };
  }
  return geometry(o2);
}
var land = feature_default(land_110m_default, land_110m_default.objects.land).features[0].geometry.coordinates;
var export_calculateBAV = import_bav.calculateBAV;
var export_calculateDigBala = import_shadbala.calculateDigBala;
var export_calculateShadbala = import_shadbala.calculateShadbala;
var export_calculateVarga = import_varga.calculateVarga;

export {import_varga, import_shadbala, import_bav, identity_default, transform_default, reverse_default, feature_default, feature, object, land, export_calculateBAV, export_calculateDigBala, export_calculateShadbala, export_calculateVarga};
