/* © mitsulab. 碧の動き。公開中の碧と同じ動きの式（歩き・立ち姿・視線・表情・身ぶり・つきそい）で、骨だけを動かす。
   人の動きの記録：CMU Graphics Lab Motion Capture Database。行列と回転の計算：three.js（MIT License・© 2010-2024 three.js authors） */
const THREE=(()=>{const WebGLCoordinateSystem = 2000;
const WebGPUCoordinateSystem = 2001;
class EventDispatcher {
addEventListener( type, listener ) {
if ( this._listeners === undefined ) this._listeners = {};
const listeners = this._listeners;
if ( listeners[ type ] === undefined ) {
listeners[ type ] = [];
}
if ( listeners[ type ].indexOf( listener ) === - 1 ) {
listeners[ type ].push( listener );
}
}
hasEventListener( type, listener ) {
if ( this._listeners === undefined ) return false;
const listeners = this._listeners;
return listeners[ type ] !== undefined && listeners[ type ].indexOf( listener ) !== - 1;
}
removeEventListener( type, listener ) {
if ( this._listeners === undefined ) return;
const listeners = this._listeners;
const listenerArray = listeners[ type ];
if ( listenerArray !== undefined ) {
const index = listenerArray.indexOf( listener );
if ( index !== - 1 ) {
listenerArray.splice( index, 1 );
}
}
}
dispatchEvent( event ) {
if ( this._listeners === undefined ) return;
const listeners = this._listeners;
const listenerArray = listeners[ event.type ];
if ( listenerArray !== undefined ) {
event.target = this;
const array = listenerArray.slice( 0 );
for ( let i = 0, l = array.length; i < l; i ++ ) {
array[ i ].call( this, event );
}
event.target = null;
}
}
}
const _lut = [ '00', '01', '02', '03', '04', '05', '06', '07', '08', '09', '0a', '0b', '0c', '0d', '0e', '0f', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '1a', '1b', '1c', '1d', '1e', '1f', '20', '21', '22', '23', '24', '25', '26', '27', '28', '29', '2a', '2b', '2c', '2d', '2e', '2f', '30', '31', '32', '33', '34', '35', '36', '37', '38', '39', '3a', '3b', '3c', '3d', '3e', '3f', '40', '41', '42', '43', '44', '45', '46', '47', '48', '49', '4a', '4b', '4c', '4d', '4e', '4f', '50', '51', '52', '53', '54', '55', '56', '57', '58', '59', '5a', '5b', '5c', '5d', '5e', '5f', '60', '61', '62', '63', '64', '65', '66', '67', '68', '69', '6a', '6b', '6c', '6d', '6e', '6f', '70', '71', '72', '73', '74', '75', '76', '77', '78', '79', '7a', '7b', '7c', '7d', '7e', '7f', '80', '81', '82', '83', '84', '85', '86', '87', '88', '89', '8a', '8b', '8c', '8d', '8e', '8f', '90', '91', '92', '93', '94', '95', '96', '97', '98', '99', '9a', '9b', '9c', '9d', '9e', '9f', 'a0', 'a1', 'a2', 'a3', 'a4', 'a5', 'a6', 'a7', 'a8', 'a9', 'aa', 'ab', 'ac', 'ad', 'ae', 'af', 'b0', 'b1', 'b2', 'b3', 'b4', 'b5', 'b6', 'b7', 'b8', 'b9', 'ba', 'bb', 'bc', 'bd', 'be', 'bf', 'c0', 'c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8', 'c9', 'ca', 'cb', 'cc', 'cd', 'ce', 'cf', 'd0', 'd1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7', 'd8', 'd9', 'da', 'db', 'dc', 'dd', 'de', 'df', 'e0', 'e1', 'e2', 'e3', 'e4', 'e5', 'e6', 'e7', 'e8', 'e9', 'ea', 'eb', 'ec', 'ed', 'ee', 'ef', 'f0', 'f1', 'f2', 'f3', 'f4', 'f5', 'f6', 'f7', 'f8', 'f9', 'fa', 'fb', 'fc', 'fd', 'fe', 'ff' ];
function generateUUID() {
const d0 = Math.random() * 0xffffffff | 0;
const d1 = Math.random() * 0xffffffff | 0;
const d2 = Math.random() * 0xffffffff | 0;
const d3 = Math.random() * 0xffffffff | 0;
const uuid = _lut[ d0 & 0xff ] + _lut[ d0 >> 8 & 0xff ] + _lut[ d0 >> 16 & 0xff ] + _lut[ d0 >> 24 & 0xff ] + '-' +
_lut[ d1 & 0xff ] + _lut[ d1 >> 8 & 0xff ] + '-' + _lut[ d1 >> 16 & 0x0f | 0x40 ] + _lut[ d1 >> 24 & 0xff ] + '-' +
_lut[ d2 & 0x3f | 0x80 ] + _lut[ d2 >> 8 & 0xff ] + '-' + _lut[ d2 >> 16 & 0xff ] + _lut[ d2 >> 24 & 0xff ] +
_lut[ d3 & 0xff ] + _lut[ d3 >> 8 & 0xff ] + _lut[ d3 >> 16 & 0xff ] + _lut[ d3 >> 24 & 0xff ];
return uuid.toLowerCase();
}
function clamp( value, min, max ) {
return Math.max( min, Math.min( max, value ) );
}
function lerp( x, y, t ) {
return ( 1 - t ) * x + t * y;
}
function normalize( value, array ) {
switch ( array.constructor ) {
case Float32Array:
return value;
case Uint32Array:
return Math.round( value * 4294967295.0 );
case Uint16Array:
return Math.round( value * 65535.0 );
case Uint8Array:
return Math.round( value * 255.0 );
case Int32Array:
return Math.round( value * 2147483647.0 );
case Int16Array:
return Math.round( value * 32767.0 );
case Int8Array:
return Math.round( value * 127.0 );
default:
throw new Error( 'Invalid component type.' );
}
}
class Matrix3 {
constructor( n11, n12, n13, n21, n22, n23, n31, n32, n33 ) {
Matrix3.prototype.isMatrix3 = true;
this.elements = [
1, 0, 0,
0, 1, 0,
0, 0, 1
];
if ( n11 !== undefined ) {
this.set( n11, n12, n13, n21, n22, n23, n31, n32, n33 );
}
}
set( n11, n12, n13, n21, n22, n23, n31, n32, n33 ) {
const te = this.elements;
te[ 0 ] = n11; te[ 1 ] = n21; te[ 2 ] = n31;
te[ 3 ] = n12; te[ 4 ] = n22; te[ 5 ] = n32;
te[ 6 ] = n13; te[ 7 ] = n23; te[ 8 ] = n33;
return this;
}
identity() {
this.set(
1, 0, 0,
0, 1, 0,
0, 0, 1
);
return this;
}
copy( m ) {
const te = this.elements;
const me = m.elements;
te[ 0 ] = me[ 0 ]; te[ 1 ] = me[ 1 ]; te[ 2 ] = me[ 2 ];
te[ 3 ] = me[ 3 ]; te[ 4 ] = me[ 4 ]; te[ 5 ] = me[ 5 ];
te[ 6 ] = me[ 6 ]; te[ 7 ] = me[ 7 ]; te[ 8 ] = me[ 8 ];
return this;
}
extractBasis( xAxis, yAxis, zAxis ) {
xAxis.setFromMatrix3Column( this, 0 );
yAxis.setFromMatrix3Column( this, 1 );
zAxis.setFromMatrix3Column( this, 2 );
return this;
}
setFromMatrix4( m ) {
const me = m.elements;
this.set(
me[ 0 ], me[ 4 ], me[ 8 ],
me[ 1 ], me[ 5 ], me[ 9 ],
me[ 2 ], me[ 6 ], me[ 10 ]
);
return this;
}
multiply( m ) {
return this.multiplyMatrices( this, m );
}
premultiply( m ) {
return this.multiplyMatrices( m, this );
}
multiplyMatrices( a, b ) {
const ae = a.elements;
const be = b.elements;
const te = this.elements;
const a11 = ae[ 0 ], a12 = ae[ 3 ], a13 = ae[ 6 ];
const a21 = ae[ 1 ], a22 = ae[ 4 ], a23 = ae[ 7 ];
const a31 = ae[ 2 ], a32 = ae[ 5 ], a33 = ae[ 8 ];
const b11 = be[ 0 ], b12 = be[ 3 ], b13 = be[ 6 ];
const b21 = be[ 1 ], b22 = be[ 4 ], b23 = be[ 7 ];
const b31 = be[ 2 ], b32 = be[ 5 ], b33 = be[ 8 ];
te[ 0 ] = a11 * b11 + a12 * b21 + a13 * b31;
te[ 3 ] = a11 * b12 + a12 * b22 + a13 * b32;
te[ 6 ] = a11 * b13 + a12 * b23 + a13 * b33;
te[ 1 ] = a21 * b11 + a22 * b21 + a23 * b31;
te[ 4 ] = a21 * b12 + a22 * b22 + a23 * b32;
te[ 7 ] = a21 * b13 + a22 * b23 + a23 * b33;
te[ 2 ] = a31 * b11 + a32 * b21 + a33 * b31;
te[ 5 ] = a31 * b12 + a32 * b22 + a33 * b32;
te[ 8 ] = a31 * b13 + a32 * b23 + a33 * b33;
return this;
}
multiplyScalar( s ) {
const te = this.elements;
te[ 0 ] *= s; te[ 3 ] *= s; te[ 6 ] *= s;
te[ 1 ] *= s; te[ 4 ] *= s; te[ 7 ] *= s;
te[ 2 ] *= s; te[ 5 ] *= s; te[ 8 ] *= s;
return this;
}
determinant() {
const te = this.elements;
const a = te[ 0 ], b = te[ 1 ], c = te[ 2 ],
d = te[ 3 ], e = te[ 4 ], f = te[ 5 ],
g = te[ 6 ], h = te[ 7 ], i = te[ 8 ];
return a * e * i - a * f * h - b * d * i + b * f * g + c * d * h - c * e * g;
}
invert() {
const te = this.elements,
n11 = te[ 0 ], n21 = te[ 1 ], n31 = te[ 2 ],
n12 = te[ 3 ], n22 = te[ 4 ], n32 = te[ 5 ],
n13 = te[ 6 ], n23 = te[ 7 ], n33 = te[ 8 ],
t11 = n33 * n22 - n32 * n23,
t12 = n32 * n13 - n33 * n12,
t13 = n23 * n12 - n22 * n13,
det = n11 * t11 + n21 * t12 + n31 * t13;
if ( det === 0 ) return this.set( 0, 0, 0, 0, 0, 0, 0, 0, 0 );
const detInv = 1 / det;
te[ 0 ] = t11 * detInv;
te[ 1 ] = ( n31 * n23 - n33 * n21 ) * detInv;
te[ 2 ] = ( n32 * n21 - n31 * n22 ) * detInv;
te[ 3 ] = t12 * detInv;
te[ 4 ] = ( n33 * n11 - n31 * n13 ) * detInv;
te[ 5 ] = ( n31 * n12 - n32 * n11 ) * detInv;
te[ 6 ] = t13 * detInv;
te[ 7 ] = ( n21 * n13 - n23 * n11 ) * detInv;
te[ 8 ] = ( n22 * n11 - n21 * n12 ) * detInv;
return this;
}
transpose() {
let tmp;
const m = this.elements;
tmp = m[ 1 ]; m[ 1 ] = m[ 3 ]; m[ 3 ] = tmp;
tmp = m[ 2 ]; m[ 2 ] = m[ 6 ]; m[ 6 ] = tmp;
tmp = m[ 5 ]; m[ 5 ] = m[ 7 ]; m[ 7 ] = tmp;
return this;
}
getNormalMatrix( matrix4 ) {
return this.setFromMatrix4( matrix4 ).invert().transpose();
}
transposeIntoArray( r ) {
const m = this.elements;
r[ 0 ] = m[ 0 ];
r[ 1 ] = m[ 3 ];
r[ 2 ] = m[ 6 ];
r[ 3 ] = m[ 1 ];
r[ 4 ] = m[ 4 ];
r[ 5 ] = m[ 7 ];
r[ 6 ] = m[ 2 ];
r[ 7 ] = m[ 5 ];
r[ 8 ] = m[ 8 ];
return this;
}
setUvTransform( tx, ty, sx, sy, rotation, cx, cy ) {
const c = Math.cos( rotation );
const s = Math.sin( rotation );
this.set(
sx * c, sx * s, - sx * ( c * cx + s * cy ) + cx + tx,
- sy * s, sy * c, - sy * ( - s * cx + c * cy ) + cy + ty,
0, 0, 1
);
return this;
}
scale( sx, sy ) {
this.premultiply( _m3.makeScale( sx, sy ) );
return this;
}
rotate( theta ) {
this.premultiply( _m3.makeRotation( - theta ) );
return this;
}
translate( tx, ty ) {
this.premultiply( _m3.makeTranslation( tx, ty ) );
return this;
}
makeTranslation( x, y ) {
if ( x.isVector2 ) {
this.set(
1, 0, x.x,
0, 1, x.y,
0, 0, 1
);
} else {
this.set(
1, 0, x,
0, 1, y,
0, 0, 1
);
}
return this;
}
makeRotation( theta ) {
const c = Math.cos( theta );
const s = Math.sin( theta );
this.set(
c, - s, 0,
s, c, 0,
0, 0, 1
);
return this;
}
makeScale( x, y ) {
this.set(
x, 0, 0,
0, y, 0,
0, 0, 1
);
return this;
}
equals( matrix ) {
const te = this.elements;
const me = matrix.elements;
for ( let i = 0; i < 9; i ++ ) {
if ( te[ i ] !== me[ i ] ) return false;
}
return true;
}
fromArray( array, offset = 0 ) {
for ( let i = 0; i < 9; i ++ ) {
this.elements[ i ] = array[ i + offset ];
}
return this;
}
toArray( array = [], offset = 0 ) {
const te = this.elements;
array[ offset ] = te[ 0 ];
array[ offset + 1 ] = te[ 1 ];
array[ offset + 2 ] = te[ 2 ];
array[ offset + 3 ] = te[ 3 ];
array[ offset + 4 ] = te[ 4 ];
array[ offset + 5 ] = te[ 5 ];
array[ offset + 6 ] = te[ 6 ];
array[ offset + 7 ] = te[ 7 ];
array[ offset + 8 ] = te[ 8 ];
return array;
}
clone() {
return new this.constructor().fromArray( this.elements );
}
}
const _m3 =   new Matrix3();
class Quaternion {
constructor( x = 0, y = 0, z = 0, w = 1 ) {
this.isQuaternion = true;
this._x = x;
this._y = y;
this._z = z;
this._w = w;
}
static slerpFlat( dst, dstOffset, src0, srcOffset0, src1, srcOffset1, t ) {
let x0 = src0[ srcOffset0 + 0 ],
y0 = src0[ srcOffset0 + 1 ],
z0 = src0[ srcOffset0 + 2 ],
w0 = src0[ srcOffset0 + 3 ];
const x1 = src1[ srcOffset1 + 0 ],
y1 = src1[ srcOffset1 + 1 ],
z1 = src1[ srcOffset1 + 2 ],
w1 = src1[ srcOffset1 + 3 ];
if ( t === 0 ) {
dst[ dstOffset + 0 ] = x0;
dst[ dstOffset + 1 ] = y0;
dst[ dstOffset + 2 ] = z0;
dst[ dstOffset + 3 ] = w0;
return;
}
if ( t === 1 ) {
dst[ dstOffset + 0 ] = x1;
dst[ dstOffset + 1 ] = y1;
dst[ dstOffset + 2 ] = z1;
dst[ dstOffset + 3 ] = w1;
return;
}
if ( w0 !== w1 || x0 !== x1 || y0 !== y1 || z0 !== z1 ) {
let s = 1 - t;
const cos = x0 * x1 + y0 * y1 + z0 * z1 + w0 * w1,
dir = ( cos >= 0 ? 1 : - 1 ),
sqrSin = 1 - cos * cos;
if ( sqrSin > Number.EPSILON ) {
const sin = Math.sqrt( sqrSin ),
len = Math.atan2( sin, cos * dir );
s = Math.sin( s * len ) / sin;
t = Math.sin( t * len ) / sin;
}
const tDir = t * dir;
x0 = x0 * s + x1 * tDir;
y0 = y0 * s + y1 * tDir;
z0 = z0 * s + z1 * tDir;
w0 = w0 * s + w1 * tDir;
if ( s === 1 - t ) {
const f = 1 / Math.sqrt( x0 * x0 + y0 * y0 + z0 * z0 + w0 * w0 );
x0 *= f;
y0 *= f;
z0 *= f;
w0 *= f;
}
}
dst[ dstOffset ] = x0;
dst[ dstOffset + 1 ] = y0;
dst[ dstOffset + 2 ] = z0;
dst[ dstOffset + 3 ] = w0;
}
static multiplyQuaternionsFlat( dst, dstOffset, src0, srcOffset0, src1, srcOffset1 ) {
const x0 = src0[ srcOffset0 ];
const y0 = src0[ srcOffset0 + 1 ];
const z0 = src0[ srcOffset0 + 2 ];
const w0 = src0[ srcOffset0 + 3 ];
const x1 = src1[ srcOffset1 ];
const y1 = src1[ srcOffset1 + 1 ];
const z1 = src1[ srcOffset1 + 2 ];
const w1 = src1[ srcOffset1 + 3 ];
dst[ dstOffset ] = x0 * w1 + w0 * x1 + y0 * z1 - z0 * y1;
dst[ dstOffset + 1 ] = y0 * w1 + w0 * y1 + z0 * x1 - x0 * z1;
dst[ dstOffset + 2 ] = z0 * w1 + w0 * z1 + x0 * y1 - y0 * x1;
dst[ dstOffset + 3 ] = w0 * w1 - x0 * x1 - y0 * y1 - z0 * z1;
return dst;
}
get x() {
return this._x;
}
set x( value ) {
this._x = value;
this._onChangeCallback();
}
get y() {
return this._y;
}
set y( value ) {
this._y = value;
this._onChangeCallback();
}
get z() {
return this._z;
}
set z( value ) {
this._z = value;
this._onChangeCallback();
}
get w() {
return this._w;
}
set w( value ) {
this._w = value;
this._onChangeCallback();
}
set( x, y, z, w ) {
this._x = x;
this._y = y;
this._z = z;
this._w = w;
this._onChangeCallback();
return this;
}
clone() {
return new this.constructor( this._x, this._y, this._z, this._w );
}
copy( quaternion ) {
this._x = quaternion.x;
this._y = quaternion.y;
this._z = quaternion.z;
this._w = quaternion.w;
this._onChangeCallback();
return this;
}
setFromEuler( euler, update = true ) {
const x = euler._x, y = euler._y, z = euler._z, order = euler._order;
const cos = Math.cos;
const sin = Math.sin;
const c1 = cos( x / 2 );
const c2 = cos( y / 2 );
const c3 = cos( z / 2 );
const s1 = sin( x / 2 );
const s2 = sin( y / 2 );
const s3 = sin( z / 2 );
switch ( order ) {
case 'XYZ':
this._x = s1 * c2 * c3 + c1 * s2 * s3;
this._y = c1 * s2 * c3 - s1 * c2 * s3;
this._z = c1 * c2 * s3 + s1 * s2 * c3;
this._w = c1 * c2 * c3 - s1 * s2 * s3;
break;
case 'YXZ':
this._x = s1 * c2 * c3 + c1 * s2 * s3;
this._y = c1 * s2 * c3 - s1 * c2 * s3;
this._z = c1 * c2 * s3 - s1 * s2 * c3;
this._w = c1 * c2 * c3 + s1 * s2 * s3;
break;
case 'ZXY':
this._x = s1 * c2 * c3 - c1 * s2 * s3;
this._y = c1 * s2 * c3 + s1 * c2 * s3;
this._z = c1 * c2 * s3 + s1 * s2 * c3;
this._w = c1 * c2 * c3 - s1 * s2 * s3;
break;
case 'ZYX':
this._x = s1 * c2 * c3 - c1 * s2 * s3;
this._y = c1 * s2 * c3 + s1 * c2 * s3;
this._z = c1 * c2 * s3 - s1 * s2 * c3;
this._w = c1 * c2 * c3 + s1 * s2 * s3;
break;
case 'YZX':
this._x = s1 * c2 * c3 + c1 * s2 * s3;
this._y = c1 * s2 * c3 + s1 * c2 * s3;
this._z = c1 * c2 * s3 - s1 * s2 * c3;
this._w = c1 * c2 * c3 - s1 * s2 * s3;
break;
case 'XZY':
this._x = s1 * c2 * c3 - c1 * s2 * s3;
this._y = c1 * s2 * c3 - s1 * c2 * s3;
this._z = c1 * c2 * s3 + s1 * s2 * c3;
this._w = c1 * c2 * c3 + s1 * s2 * s3;
break;
default:
console.warn( 'THREE.Quaternion: .setFromEuler() encountered an unknown order: ' + order );
}
if ( update === true ) this._onChangeCallback();
return this;
}
setFromAxisAngle( axis, angle ) {
const halfAngle = angle / 2, s = Math.sin( halfAngle );
this._x = axis.x * s;
this._y = axis.y * s;
this._z = axis.z * s;
this._w = Math.cos( halfAngle );
this._onChangeCallback();
return this;
}
setFromRotationMatrix( m ) {
const te = m.elements,
m11 = te[ 0 ], m12 = te[ 4 ], m13 = te[ 8 ],
m21 = te[ 1 ], m22 = te[ 5 ], m23 = te[ 9 ],
m31 = te[ 2 ], m32 = te[ 6 ], m33 = te[ 10 ],
trace = m11 + m22 + m33;
if ( trace > 0 ) {
const s = 0.5 / Math.sqrt( trace + 1.0 );
this._w = 0.25 / s;
this._x = ( m32 - m23 ) * s;
this._y = ( m13 - m31 ) * s;
this._z = ( m21 - m12 ) * s;
} else if ( m11 > m22 && m11 > m33 ) {
const s = 2.0 * Math.sqrt( 1.0 + m11 - m22 - m33 );
this._w = ( m32 - m23 ) / s;
this._x = 0.25 * s;
this._y = ( m12 + m21 ) / s;
this._z = ( m13 + m31 ) / s;
} else if ( m22 > m33 ) {
const s = 2.0 * Math.sqrt( 1.0 + m22 - m11 - m33 );
this._w = ( m13 - m31 ) / s;
this._x = ( m12 + m21 ) / s;
this._y = 0.25 * s;
this._z = ( m23 + m32 ) / s;
} else {
const s = 2.0 * Math.sqrt( 1.0 + m33 - m11 - m22 );
this._w = ( m21 - m12 ) / s;
this._x = ( m13 + m31 ) / s;
this._y = ( m23 + m32 ) / s;
this._z = 0.25 * s;
}
this._onChangeCallback();
return this;
}
setFromUnitVectors( vFrom, vTo ) {
let r = vFrom.dot( vTo ) + 1;
if ( r < Number.EPSILON ) {
r = 0;
if ( Math.abs( vFrom.x ) > Math.abs( vFrom.z ) ) {
this._x = - vFrom.y;
this._y = vFrom.x;
this._z = 0;
this._w = r;
} else {
this._x = 0;
this._y = - vFrom.z;
this._z = vFrom.y;
this._w = r;
}
} else {
this._x = vFrom.y * vTo.z - vFrom.z * vTo.y;
this._y = vFrom.z * vTo.x - vFrom.x * vTo.z;
this._z = vFrom.x * vTo.y - vFrom.y * vTo.x;
this._w = r;
}
return this.normalize();
}
angleTo( q ) {
return 2 * Math.acos( Math.abs( clamp( this.dot( q ), - 1, 1 ) ) );
}
rotateTowards( q, step ) {
const angle = this.angleTo( q );
if ( angle === 0 ) return this;
const t = Math.min( 1, step / angle );
this.slerp( q, t );
return this;
}
identity() {
return this.set( 0, 0, 0, 1 );
}
invert() {
return this.conjugate();
}
conjugate() {
this._x *= - 1;
this._y *= - 1;
this._z *= - 1;
this._onChangeCallback();
return this;
}
dot( v ) {
return this._x * v._x + this._y * v._y + this._z * v._z + this._w * v._w;
}
lengthSq() {
return this._x * this._x + this._y * this._y + this._z * this._z + this._w * this._w;
}
length() {
return Math.sqrt( this._x * this._x + this._y * this._y + this._z * this._z + this._w * this._w );
}
normalize() {
let l = this.length();
if ( l === 0 ) {
this._x = 0;
this._y = 0;
this._z = 0;
this._w = 1;
} else {
l = 1 / l;
this._x = this._x * l;
this._y = this._y * l;
this._z = this._z * l;
this._w = this._w * l;
}
this._onChangeCallback();
return this;
}
multiply( q ) {
return this.multiplyQuaternions( this, q );
}
premultiply( q ) {
return this.multiplyQuaternions( q, this );
}
multiplyQuaternions( a, b ) {
const qax = a._x, qay = a._y, qaz = a._z, qaw = a._w;
const qbx = b._x, qby = b._y, qbz = b._z, qbw = b._w;
this._x = qax * qbw + qaw * qbx + qay * qbz - qaz * qby;
this._y = qay * qbw + qaw * qby + qaz * qbx - qax * qbz;
this._z = qaz * qbw + qaw * qbz + qax * qby - qay * qbx;
this._w = qaw * qbw - qax * qbx - qay * qby - qaz * qbz;
this._onChangeCallback();
return this;
}
slerp( qb, t ) {
if ( t === 0 ) return this;
if ( t === 1 ) return this.copy( qb );
const x = this._x, y = this._y, z = this._z, w = this._w;
let cosHalfTheta = w * qb._w + x * qb._x + y * qb._y + z * qb._z;
if ( cosHalfTheta < 0 ) {
this._w = - qb._w;
this._x = - qb._x;
this._y = - qb._y;
this._z = - qb._z;
cosHalfTheta = - cosHalfTheta;
} else {
this.copy( qb );
}
if ( cosHalfTheta >= 1.0 ) {
this._w = w;
this._x = x;
this._y = y;
this._z = z;
return this;
}
const sqrSinHalfTheta = 1.0 - cosHalfTheta * cosHalfTheta;
if ( sqrSinHalfTheta <= Number.EPSILON ) {
const s = 1 - t;
this._w = s * w + t * this._w;
this._x = s * x + t * this._x;
this._y = s * y + t * this._y;
this._z = s * z + t * this._z;
this.normalize();
return this;
}
const sinHalfTheta = Math.sqrt( sqrSinHalfTheta );
const halfTheta = Math.atan2( sinHalfTheta, cosHalfTheta );
const ratioA = Math.sin( ( 1 - t ) * halfTheta ) / sinHalfTheta,
ratioB = Math.sin( t * halfTheta ) / sinHalfTheta;
this._w = ( w * ratioA + this._w * ratioB );
this._x = ( x * ratioA + this._x * ratioB );
this._y = ( y * ratioA + this._y * ratioB );
this._z = ( z * ratioA + this._z * ratioB );
this._onChangeCallback();
return this;
}
slerpQuaternions( qa, qb, t ) {
return this.copy( qa ).slerp( qb, t );
}
random() {
const theta1 = 2 * Math.PI * Math.random();
const theta2 = 2 * Math.PI * Math.random();
const x0 = Math.random();
const r1 = Math.sqrt( 1 - x0 );
const r2 = Math.sqrt( x0 );
return this.set(
r1 * Math.sin( theta1 ),
r1 * Math.cos( theta1 ),
r2 * Math.sin( theta2 ),
r2 * Math.cos( theta2 ),
);
}
equals( quaternion ) {
return ( quaternion._x === this._x ) && ( quaternion._y === this._y ) && ( quaternion._z === this._z ) && ( quaternion._w === this._w );
}
fromArray( array, offset = 0 ) {
this._x = array[ offset ];
this._y = array[ offset + 1 ];
this._z = array[ offset + 2 ];
this._w = array[ offset + 3 ];
this._onChangeCallback();
return this;
}
toArray( array = [], offset = 0 ) {
array[ offset ] = this._x;
array[ offset + 1 ] = this._y;
array[ offset + 2 ] = this._z;
array[ offset + 3 ] = this._w;
return array;
}
fromBufferAttribute( attribute, index ) {
this._x = attribute.getX( index );
this._y = attribute.getY( index );
this._z = attribute.getZ( index );
this._w = attribute.getW( index );
this._onChangeCallback();
return this;
}
toJSON() {
return this.toArray();
}
_onChange( callback ) {
this._onChangeCallback = callback;
return this;
}
_onChangeCallback() {}
*[ Symbol.iterator ]() {
yield this._x;
yield this._y;
yield this._z;
yield this._w;
}
}
class Vector3 {
constructor( x = 0, y = 0, z = 0 ) {
Vector3.prototype.isVector3 = true;
this.x = x;
this.y = y;
this.z = z;
}
set( x, y, z ) {
if ( z === undefined ) z = this.z;
this.x = x;
this.y = y;
this.z = z;
return this;
}
setScalar( scalar ) {
this.x = scalar;
this.y = scalar;
this.z = scalar;
return this;
}
setX( x ) {
this.x = x;
return this;
}
setY( y ) {
this.y = y;
return this;
}
setZ( z ) {
this.z = z;
return this;
}
setComponent( index, value ) {
switch ( index ) {
case 0: this.x = value; break;
case 1: this.y = value; break;
case 2: this.z = value; break;
default: throw new Error( 'index is out of range: ' + index );
}
return this;
}
getComponent( index ) {
switch ( index ) {
case 0: return this.x;
case 1: return this.y;
case 2: return this.z;
default: throw new Error( 'index is out of range: ' + index );
}
}
clone() {
return new this.constructor( this.x, this.y, this.z );
}
copy( v ) {
this.x = v.x;
this.y = v.y;
this.z = v.z;
return this;
}
add( v ) {
this.x += v.x;
this.y += v.y;
this.z += v.z;
return this;
}
addScalar( s ) {
this.x += s;
this.y += s;
this.z += s;
return this;
}
addVectors( a, b ) {
this.x = a.x + b.x;
this.y = a.y + b.y;
this.z = a.z + b.z;
return this;
}
addScaledVector( v, s ) {
this.x += v.x * s;
this.y += v.y * s;
this.z += v.z * s;
return this;
}
sub( v ) {
this.x -= v.x;
this.y -= v.y;
this.z -= v.z;
return this;
}
subScalar( s ) {
this.x -= s;
this.y -= s;
this.z -= s;
return this;
}
subVectors( a, b ) {
this.x = a.x - b.x;
this.y = a.y - b.y;
this.z = a.z - b.z;
return this;
}
multiply( v ) {
this.x *= v.x;
this.y *= v.y;
this.z *= v.z;
return this;
}
multiplyScalar( scalar ) {
this.x *= scalar;
this.y *= scalar;
this.z *= scalar;
return this;
}
multiplyVectors( a, b ) {
this.x = a.x * b.x;
this.y = a.y * b.y;
this.z = a.z * b.z;
return this;
}
applyEuler( euler ) {
return this.applyQuaternion( _quaternion$4.setFromEuler( euler ) );
}
applyAxisAngle( axis, angle ) {
return this.applyQuaternion( _quaternion$4.setFromAxisAngle( axis, angle ) );
}
applyMatrix3( m ) {
const x = this.x, y = this.y, z = this.z;
const e = m.elements;
this.x = e[ 0 ] * x + e[ 3 ] * y + e[ 6 ] * z;
this.y = e[ 1 ] * x + e[ 4 ] * y + e[ 7 ] * z;
this.z = e[ 2 ] * x + e[ 5 ] * y + e[ 8 ] * z;
return this;
}
applyNormalMatrix( m ) {
return this.applyMatrix3( m ).normalize();
}
applyMatrix4( m ) {
const x = this.x, y = this.y, z = this.z;
const e = m.elements;
const w = 1 / ( e[ 3 ] * x + e[ 7 ] * y + e[ 11 ] * z + e[ 15 ] );
this.x = ( e[ 0 ] * x + e[ 4 ] * y + e[ 8 ] * z + e[ 12 ] ) * w;
this.y = ( e[ 1 ] * x + e[ 5 ] * y + e[ 9 ] * z + e[ 13 ] ) * w;
this.z = ( e[ 2 ] * x + e[ 6 ] * y + e[ 10 ] * z + e[ 14 ] ) * w;
return this;
}
applyQuaternion( q ) {
const vx = this.x, vy = this.y, vz = this.z;
const qx = q.x, qy = q.y, qz = q.z, qw = q.w;
const tx = 2 * ( qy * vz - qz * vy );
const ty = 2 * ( qz * vx - qx * vz );
const tz = 2 * ( qx * vy - qy * vx );
this.x = vx + qw * tx + qy * tz - qz * ty;
this.y = vy + qw * ty + qz * tx - qx * tz;
this.z = vz + qw * tz + qx * ty - qy * tx;
return this;
}
project( camera ) {
return this.applyMatrix4( camera.matrixWorldInverse ).applyMatrix4( camera.projectionMatrix );
}
unproject( camera ) {
return this.applyMatrix4( camera.projectionMatrixInverse ).applyMatrix4( camera.matrixWorld );
}
transformDirection( m ) {
const x = this.x, y = this.y, z = this.z;
const e = m.elements;
this.x = e[ 0 ] * x + e[ 4 ] * y + e[ 8 ] * z;
this.y = e[ 1 ] * x + e[ 5 ] * y + e[ 9 ] * z;
this.z = e[ 2 ] * x + e[ 6 ] * y + e[ 10 ] * z;
return this.normalize();
}
divide( v ) {
this.x /= v.x;
this.y /= v.y;
this.z /= v.z;
return this;
}
divideScalar( scalar ) {
return this.multiplyScalar( 1 / scalar );
}
min( v ) {
this.x = Math.min( this.x, v.x );
this.y = Math.min( this.y, v.y );
this.z = Math.min( this.z, v.z );
return this;
}
max( v ) {
this.x = Math.max( this.x, v.x );
this.y = Math.max( this.y, v.y );
this.z = Math.max( this.z, v.z );
return this;
}
clamp( min, max ) {
this.x = Math.max( min.x, Math.min( max.x, this.x ) );
this.y = Math.max( min.y, Math.min( max.y, this.y ) );
this.z = Math.max( min.z, Math.min( max.z, this.z ) );
return this;
}
clampScalar( minVal, maxVal ) {
this.x = Math.max( minVal, Math.min( maxVal, this.x ) );
this.y = Math.max( minVal, Math.min( maxVal, this.y ) );
this.z = Math.max( minVal, Math.min( maxVal, this.z ) );
return this;
}
clampLength( min, max ) {
const length = this.length();
return this.divideScalar( length || 1 ).multiplyScalar( Math.max( min, Math.min( max, length ) ) );
}
floor() {
this.x = Math.floor( this.x );
this.y = Math.floor( this.y );
this.z = Math.floor( this.z );
return this;
}
ceil() {
this.x = Math.ceil( this.x );
this.y = Math.ceil( this.y );
this.z = Math.ceil( this.z );
return this;
}
round() {
this.x = Math.round( this.x );
this.y = Math.round( this.y );
this.z = Math.round( this.z );
return this;
}
roundToZero() {
this.x = Math.trunc( this.x );
this.y = Math.trunc( this.y );
this.z = Math.trunc( this.z );
return this;
}
negate() {
this.x = - this.x;
this.y = - this.y;
this.z = - this.z;
return this;
}
dot( v ) {
return this.x * v.x + this.y * v.y + this.z * v.z;
}
lengthSq() {
return this.x * this.x + this.y * this.y + this.z * this.z;
}
length() {
return Math.sqrt( this.x * this.x + this.y * this.y + this.z * this.z );
}
manhattanLength() {
return Math.abs( this.x ) + Math.abs( this.y ) + Math.abs( this.z );
}
normalize() {
return this.divideScalar( this.length() || 1 );
}
setLength( length ) {
return this.normalize().multiplyScalar( length );
}
lerp( v, alpha ) {
this.x += ( v.x - this.x ) * alpha;
this.y += ( v.y - this.y ) * alpha;
this.z += ( v.z - this.z ) * alpha;
return this;
}
lerpVectors( v1, v2, alpha ) {
this.x = v1.x + ( v2.x - v1.x ) * alpha;
this.y = v1.y + ( v2.y - v1.y ) * alpha;
this.z = v1.z + ( v2.z - v1.z ) * alpha;
return this;
}
cross( v ) {
return this.crossVectors( this, v );
}
crossVectors( a, b ) {
const ax = a.x, ay = a.y, az = a.z;
const bx = b.x, by = b.y, bz = b.z;
this.x = ay * bz - az * by;
this.y = az * bx - ax * bz;
this.z = ax * by - ay * bx;
return this;
}
projectOnVector( v ) {
const denominator = v.lengthSq();
if ( denominator === 0 ) return this.set( 0, 0, 0 );
const scalar = v.dot( this ) / denominator;
return this.copy( v ).multiplyScalar( scalar );
}
projectOnPlane( planeNormal ) {
_vector$c.copy( this ).projectOnVector( planeNormal );
return this.sub( _vector$c );
}
reflect( normal ) {
return this.sub( _vector$c.copy( normal ).multiplyScalar( 2 * this.dot( normal ) ) );
}
angleTo( v ) {
const denominator = Math.sqrt( this.lengthSq() * v.lengthSq() );
if ( denominator === 0 ) return Math.PI / 2;
const theta = this.dot( v ) / denominator;
return Math.acos( clamp( theta, - 1, 1 ) );
}
distanceTo( v ) {
return Math.sqrt( this.distanceToSquared( v ) );
}
distanceToSquared( v ) {
const dx = this.x - v.x, dy = this.y - v.y, dz = this.z - v.z;
return dx * dx + dy * dy + dz * dz;
}
manhattanDistanceTo( v ) {
return Math.abs( this.x - v.x ) + Math.abs( this.y - v.y ) + Math.abs( this.z - v.z );
}
setFromSpherical( s ) {
return this.setFromSphericalCoords( s.radius, s.phi, s.theta );
}
setFromSphericalCoords( radius, phi, theta ) {
const sinPhiRadius = Math.sin( phi ) * radius;
this.x = sinPhiRadius * Math.sin( theta );
this.y = Math.cos( phi ) * radius;
this.z = sinPhiRadius * Math.cos( theta );
return this;
}
setFromCylindrical( c ) {
return this.setFromCylindricalCoords( c.radius, c.theta, c.y );
}
setFromCylindricalCoords( radius, theta, y ) {
this.x = radius * Math.sin( theta );
this.y = y;
this.z = radius * Math.cos( theta );
return this;
}
setFromMatrixPosition( m ) {
const e = m.elements;
this.x = e[ 12 ];
this.y = e[ 13 ];
this.z = e[ 14 ];
return this;
}
setFromMatrixScale( m ) {
const sx = this.setFromMatrixColumn( m, 0 ).length();
const sy = this.setFromMatrixColumn( m, 1 ).length();
const sz = this.setFromMatrixColumn( m, 2 ).length();
this.x = sx;
this.y = sy;
this.z = sz;
return this;
}
setFromMatrixColumn( m, index ) {
return this.fromArray( m.elements, index * 4 );
}
setFromMatrix3Column( m, index ) {
return this.fromArray( m.elements, index * 3 );
}
setFromEuler( e ) {
this.x = e._x;
this.y = e._y;
this.z = e._z;
return this;
}
setFromColor( c ) {
this.x = c.r;
this.y = c.g;
this.z = c.b;
return this;
}
equals( v ) {
return ( ( v.x === this.x ) && ( v.y === this.y ) && ( v.z === this.z ) );
}
fromArray( array, offset = 0 ) {
this.x = array[ offset ];
this.y = array[ offset + 1 ];
this.z = array[ offset + 2 ];
return this;
}
toArray( array = [], offset = 0 ) {
array[ offset ] = this.x;
array[ offset + 1 ] = this.y;
array[ offset + 2 ] = this.z;
return array;
}
fromBufferAttribute( attribute, index ) {
this.x = attribute.getX( index );
this.y = attribute.getY( index );
this.z = attribute.getZ( index );
return this;
}
random() {
this.x = Math.random();
this.y = Math.random();
this.z = Math.random();
return this;
}
randomDirection() {
const theta = Math.random() * Math.PI * 2;
const u = Math.random() * 2 - 1;
const c = Math.sqrt( 1 - u * u );
this.x = c * Math.cos( theta );
this.y = u;
this.z = c * Math.sin( theta );
return this;
}
*[ Symbol.iterator ]() {
yield this.x;
yield this.y;
yield this.z;
}
}
const _vector$c =   new Vector3();
const _quaternion$4 =   new Quaternion();
class Matrix4 {
constructor( n11, n12, n13, n14, n21, n22, n23, n24, n31, n32, n33, n34, n41, n42, n43, n44 ) {
Matrix4.prototype.isMatrix4 = true;
this.elements = [
1, 0, 0, 0,
0, 1, 0, 0,
0, 0, 1, 0,
0, 0, 0, 1
];
if ( n11 !== undefined ) {
this.set( n11, n12, n13, n14, n21, n22, n23, n24, n31, n32, n33, n34, n41, n42, n43, n44 );
}
}
set( n11, n12, n13, n14, n21, n22, n23, n24, n31, n32, n33, n34, n41, n42, n43, n44 ) {
const te = this.elements;
te[ 0 ] = n11; te[ 4 ] = n12; te[ 8 ] = n13; te[ 12 ] = n14;
te[ 1 ] = n21; te[ 5 ] = n22; te[ 9 ] = n23; te[ 13 ] = n24;
te[ 2 ] = n31; te[ 6 ] = n32; te[ 10 ] = n33; te[ 14 ] = n34;
te[ 3 ] = n41; te[ 7 ] = n42; te[ 11 ] = n43; te[ 15 ] = n44;
return this;
}
identity() {
this.set(
1, 0, 0, 0,
0, 1, 0, 0,
0, 0, 1, 0,
0, 0, 0, 1
);
return this;
}
clone() {
return new Matrix4().fromArray( this.elements );
}
copy( m ) {
const te = this.elements;
const me = m.elements;
te[ 0 ] = me[ 0 ]; te[ 1 ] = me[ 1 ]; te[ 2 ] = me[ 2 ]; te[ 3 ] = me[ 3 ];
te[ 4 ] = me[ 4 ]; te[ 5 ] = me[ 5 ]; te[ 6 ] = me[ 6 ]; te[ 7 ] = me[ 7 ];
te[ 8 ] = me[ 8 ]; te[ 9 ] = me[ 9 ]; te[ 10 ] = me[ 10 ]; te[ 11 ] = me[ 11 ];
te[ 12 ] = me[ 12 ]; te[ 13 ] = me[ 13 ]; te[ 14 ] = me[ 14 ]; te[ 15 ] = me[ 15 ];
return this;
}
copyPosition( m ) {
const te = this.elements, me = m.elements;
te[ 12 ] = me[ 12 ];
te[ 13 ] = me[ 13 ];
te[ 14 ] = me[ 14 ];
return this;
}
setFromMatrix3( m ) {
const me = m.elements;
this.set(
me[ 0 ], me[ 3 ], me[ 6 ], 0,
me[ 1 ], me[ 4 ], me[ 7 ], 0,
me[ 2 ], me[ 5 ], me[ 8 ], 0,
0, 0, 0, 1
);
return this;
}
extractBasis( xAxis, yAxis, zAxis ) {
xAxis.setFromMatrixColumn( this, 0 );
yAxis.setFromMatrixColumn( this, 1 );
zAxis.setFromMatrixColumn( this, 2 );
return this;
}
makeBasis( xAxis, yAxis, zAxis ) {
this.set(
xAxis.x, yAxis.x, zAxis.x, 0,
xAxis.y, yAxis.y, zAxis.y, 0,
xAxis.z, yAxis.z, zAxis.z, 0,
0, 0, 0, 1
);
return this;
}
extractRotation( m ) {
const te = this.elements;
const me = m.elements;
const scaleX = 1 / _v1$5.setFromMatrixColumn( m, 0 ).length();
const scaleY = 1 / _v1$5.setFromMatrixColumn( m, 1 ).length();
const scaleZ = 1 / _v1$5.setFromMatrixColumn( m, 2 ).length();
te[ 0 ] = me[ 0 ] * scaleX;
te[ 1 ] = me[ 1 ] * scaleX;
te[ 2 ] = me[ 2 ] * scaleX;
te[ 3 ] = 0;
te[ 4 ] = me[ 4 ] * scaleY;
te[ 5 ] = me[ 5 ] * scaleY;
te[ 6 ] = me[ 6 ] * scaleY;
te[ 7 ] = 0;
te[ 8 ] = me[ 8 ] * scaleZ;
te[ 9 ] = me[ 9 ] * scaleZ;
te[ 10 ] = me[ 10 ] * scaleZ;
te[ 11 ] = 0;
te[ 12 ] = 0;
te[ 13 ] = 0;
te[ 14 ] = 0;
te[ 15 ] = 1;
return this;
}
makeRotationFromEuler( euler ) {
const te = this.elements;
const x = euler.x, y = euler.y, z = euler.z;
const a = Math.cos( x ), b = Math.sin( x );
const c = Math.cos( y ), d = Math.sin( y );
const e = Math.cos( z ), f = Math.sin( z );
if ( euler.order === 'XYZ' ) {
const ae = a * e, af = a * f, be = b * e, bf = b * f;
te[ 0 ] = c * e;
te[ 4 ] = - c * f;
te[ 8 ] = d;
te[ 1 ] = af + be * d;
te[ 5 ] = ae - bf * d;
te[ 9 ] = - b * c;
te[ 2 ] = bf - ae * d;
te[ 6 ] = be + af * d;
te[ 10 ] = a * c;
} else if ( euler.order === 'YXZ' ) {
const ce = c * e, cf = c * f, de = d * e, df = d * f;
te[ 0 ] = ce + df * b;
te[ 4 ] = de * b - cf;
te[ 8 ] = a * d;
te[ 1 ] = a * f;
te[ 5 ] = a * e;
te[ 9 ] = - b;
te[ 2 ] = cf * b - de;
te[ 6 ] = df + ce * b;
te[ 10 ] = a * c;
} else if ( euler.order === 'ZXY' ) {
const ce = c * e, cf = c * f, de = d * e, df = d * f;
te[ 0 ] = ce - df * b;
te[ 4 ] = - a * f;
te[ 8 ] = de + cf * b;
te[ 1 ] = cf + de * b;
te[ 5 ] = a * e;
te[ 9 ] = df - ce * b;
te[ 2 ] = - a * d;
te[ 6 ] = b;
te[ 10 ] = a * c;
} else if ( euler.order === 'ZYX' ) {
const ae = a * e, af = a * f, be = b * e, bf = b * f;
te[ 0 ] = c * e;
te[ 4 ] = be * d - af;
te[ 8 ] = ae * d + bf;
te[ 1 ] = c * f;
te[ 5 ] = bf * d + ae;
te[ 9 ] = af * d - be;
te[ 2 ] = - d;
te[ 6 ] = b * c;
te[ 10 ] = a * c;
} else if ( euler.order === 'YZX' ) {
const ac = a * c, ad = a * d, bc = b * c, bd = b * d;
te[ 0 ] = c * e;
te[ 4 ] = bd - ac * f;
te[ 8 ] = bc * f + ad;
te[ 1 ] = f;
te[ 5 ] = a * e;
te[ 9 ] = - b * e;
te[ 2 ] = - d * e;
te[ 6 ] = ad * f + bc;
te[ 10 ] = ac - bd * f;
} else if ( euler.order === 'XZY' ) {
const ac = a * c, ad = a * d, bc = b * c, bd = b * d;
te[ 0 ] = c * e;
te[ 4 ] = - f;
te[ 8 ] = d * e;
te[ 1 ] = ac * f + bd;
te[ 5 ] = a * e;
te[ 9 ] = ad * f - bc;
te[ 2 ] = bc * f - ad;
te[ 6 ] = b * e;
te[ 10 ] = bd * f + ac;
}
te[ 3 ] = 0;
te[ 7 ] = 0;
te[ 11 ] = 0;
te[ 12 ] = 0;
te[ 13 ] = 0;
te[ 14 ] = 0;
te[ 15 ] = 1;
return this;
}
makeRotationFromQuaternion( q ) {
return this.compose( _zero, q, _one );
}
lookAt( eye, target, up ) {
const te = this.elements;
_z.subVectors( eye, target );
if ( _z.lengthSq() === 0 ) {
_z.z = 1;
}
_z.normalize();
_x.crossVectors( up, _z );
if ( _x.lengthSq() === 0 ) {
if ( Math.abs( up.z ) === 1 ) {
_z.x += 0.0001;
} else {
_z.z += 0.0001;
}
_z.normalize();
_x.crossVectors( up, _z );
}
_x.normalize();
_y.crossVectors( _z, _x );
te[ 0 ] = _x.x; te[ 4 ] = _y.x; te[ 8 ] = _z.x;
te[ 1 ] = _x.y; te[ 5 ] = _y.y; te[ 9 ] = _z.y;
te[ 2 ] = _x.z; te[ 6 ] = _y.z; te[ 10 ] = _z.z;
return this;
}
multiply( m ) {
return this.multiplyMatrices( this, m );
}
premultiply( m ) {
return this.multiplyMatrices( m, this );
}
multiplyMatrices( a, b ) {
const ae = a.elements;
const be = b.elements;
const te = this.elements;
const a11 = ae[ 0 ], a12 = ae[ 4 ], a13 = ae[ 8 ], a14 = ae[ 12 ];
const a21 = ae[ 1 ], a22 = ae[ 5 ], a23 = ae[ 9 ], a24 = ae[ 13 ];
const a31 = ae[ 2 ], a32 = ae[ 6 ], a33 = ae[ 10 ], a34 = ae[ 14 ];
const a41 = ae[ 3 ], a42 = ae[ 7 ], a43 = ae[ 11 ], a44 = ae[ 15 ];
const b11 = be[ 0 ], b12 = be[ 4 ], b13 = be[ 8 ], b14 = be[ 12 ];
const b21 = be[ 1 ], b22 = be[ 5 ], b23 = be[ 9 ], b24 = be[ 13 ];
const b31 = be[ 2 ], b32 = be[ 6 ], b33 = be[ 10 ], b34 = be[ 14 ];
const b41 = be[ 3 ], b42 = be[ 7 ], b43 = be[ 11 ], b44 = be[ 15 ];
te[ 0 ] = a11 * b11 + a12 * b21 + a13 * b31 + a14 * b41;
te[ 4 ] = a11 * b12 + a12 * b22 + a13 * b32 + a14 * b42;
te[ 8 ] = a11 * b13 + a12 * b23 + a13 * b33 + a14 * b43;
te[ 12 ] = a11 * b14 + a12 * b24 + a13 * b34 + a14 * b44;
te[ 1 ] = a21 * b11 + a22 * b21 + a23 * b31 + a24 * b41;
te[ 5 ] = a21 * b12 + a22 * b22 + a23 * b32 + a24 * b42;
te[ 9 ] = a21 * b13 + a22 * b23 + a23 * b33 + a24 * b43;
te[ 13 ] = a21 * b14 + a22 * b24 + a23 * b34 + a24 * b44;
te[ 2 ] = a31 * b11 + a32 * b21 + a33 * b31 + a34 * b41;
te[ 6 ] = a31 * b12 + a32 * b22 + a33 * b32 + a34 * b42;
te[ 10 ] = a31 * b13 + a32 * b23 + a33 * b33 + a34 * b43;
te[ 14 ] = a31 * b14 + a32 * b24 + a33 * b34 + a34 * b44;
te[ 3 ] = a41 * b11 + a42 * b21 + a43 * b31 + a44 * b41;
te[ 7 ] = a41 * b12 + a42 * b22 + a43 * b32 + a44 * b42;
te[ 11 ] = a41 * b13 + a42 * b23 + a43 * b33 + a44 * b43;
te[ 15 ] = a41 * b14 + a42 * b24 + a43 * b34 + a44 * b44;
return this;
}
multiplyScalar( s ) {
const te = this.elements;
te[ 0 ] *= s; te[ 4 ] *= s; te[ 8 ] *= s; te[ 12 ] *= s;
te[ 1 ] *= s; te[ 5 ] *= s; te[ 9 ] *= s; te[ 13 ] *= s;
te[ 2 ] *= s; te[ 6 ] *= s; te[ 10 ] *= s; te[ 14 ] *= s;
te[ 3 ] *= s; te[ 7 ] *= s; te[ 11 ] *= s; te[ 15 ] *= s;
return this;
}
determinant() {
const te = this.elements;
const n11 = te[ 0 ], n12 = te[ 4 ], n13 = te[ 8 ], n14 = te[ 12 ];
const n21 = te[ 1 ], n22 = te[ 5 ], n23 = te[ 9 ], n24 = te[ 13 ];
const n31 = te[ 2 ], n32 = te[ 6 ], n33 = te[ 10 ], n34 = te[ 14 ];
const n41 = te[ 3 ], n42 = te[ 7 ], n43 = te[ 11 ], n44 = te[ 15 ];
return (
n41 * (
+ n14 * n23 * n32
- n13 * n24 * n32
- n14 * n22 * n33
+ n12 * n24 * n33
+ n13 * n22 * n34
- n12 * n23 * n34
) +
n42 * (
+ n11 * n23 * n34
- n11 * n24 * n33
+ n14 * n21 * n33
- n13 * n21 * n34
+ n13 * n24 * n31
- n14 * n23 * n31
) +
n43 * (
+ n11 * n24 * n32
- n11 * n22 * n34
- n14 * n21 * n32
+ n12 * n21 * n34
+ n14 * n22 * n31
- n12 * n24 * n31
) +
n44 * (
- n13 * n22 * n31
- n11 * n23 * n32
+ n11 * n22 * n33
+ n13 * n21 * n32
- n12 * n21 * n33
+ n12 * n23 * n31
)
);
}
transpose() {
const te = this.elements;
let tmp;
tmp = te[ 1 ]; te[ 1 ] = te[ 4 ]; te[ 4 ] = tmp;
tmp = te[ 2 ]; te[ 2 ] = te[ 8 ]; te[ 8 ] = tmp;
tmp = te[ 6 ]; te[ 6 ] = te[ 9 ]; te[ 9 ] = tmp;
tmp = te[ 3 ]; te[ 3 ] = te[ 12 ]; te[ 12 ] = tmp;
tmp = te[ 7 ]; te[ 7 ] = te[ 13 ]; te[ 13 ] = tmp;
tmp = te[ 11 ]; te[ 11 ] = te[ 14 ]; te[ 14 ] = tmp;
return this;
}
setPosition( x, y, z ) {
const te = this.elements;
if ( x.isVector3 ) {
te[ 12 ] = x.x;
te[ 13 ] = x.y;
te[ 14 ] = x.z;
} else {
te[ 12 ] = x;
te[ 13 ] = y;
te[ 14 ] = z;
}
return this;
}
invert() {
const te = this.elements,
n11 = te[ 0 ], n21 = te[ 1 ], n31 = te[ 2 ], n41 = te[ 3 ],
n12 = te[ 4 ], n22 = te[ 5 ], n32 = te[ 6 ], n42 = te[ 7 ],
n13 = te[ 8 ], n23 = te[ 9 ], n33 = te[ 10 ], n43 = te[ 11 ],
n14 = te[ 12 ], n24 = te[ 13 ], n34 = te[ 14 ], n44 = te[ 15 ],
t11 = n23 * n34 * n42 - n24 * n33 * n42 + n24 * n32 * n43 - n22 * n34 * n43 - n23 * n32 * n44 + n22 * n33 * n44,
t12 = n14 * n33 * n42 - n13 * n34 * n42 - n14 * n32 * n43 + n12 * n34 * n43 + n13 * n32 * n44 - n12 * n33 * n44,
t13 = n13 * n24 * n42 - n14 * n23 * n42 + n14 * n22 * n43 - n12 * n24 * n43 - n13 * n22 * n44 + n12 * n23 * n44,
t14 = n14 * n23 * n32 - n13 * n24 * n32 - n14 * n22 * n33 + n12 * n24 * n33 + n13 * n22 * n34 - n12 * n23 * n34;
const det = n11 * t11 + n21 * t12 + n31 * t13 + n41 * t14;
if ( det === 0 ) return this.set( 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0 );
const detInv = 1 / det;
te[ 0 ] = t11 * detInv;
te[ 1 ] = ( n24 * n33 * n41 - n23 * n34 * n41 - n24 * n31 * n43 + n21 * n34 * n43 + n23 * n31 * n44 - n21 * n33 * n44 ) * detInv;
te[ 2 ] = ( n22 * n34 * n41 - n24 * n32 * n41 + n24 * n31 * n42 - n21 * n34 * n42 - n22 * n31 * n44 + n21 * n32 * n44 ) * detInv;
te[ 3 ] = ( n23 * n32 * n41 - n22 * n33 * n41 - n23 * n31 * n42 + n21 * n33 * n42 + n22 * n31 * n43 - n21 * n32 * n43 ) * detInv;
te[ 4 ] = t12 * detInv;
te[ 5 ] = ( n13 * n34 * n41 - n14 * n33 * n41 + n14 * n31 * n43 - n11 * n34 * n43 - n13 * n31 * n44 + n11 * n33 * n44 ) * detInv;
te[ 6 ] = ( n14 * n32 * n41 - n12 * n34 * n41 - n14 * n31 * n42 + n11 * n34 * n42 + n12 * n31 * n44 - n11 * n32 * n44 ) * detInv;
te[ 7 ] = ( n12 * n33 * n41 - n13 * n32 * n41 + n13 * n31 * n42 - n11 * n33 * n42 - n12 * n31 * n43 + n11 * n32 * n43 ) * detInv;
te[ 8 ] = t13 * detInv;
te[ 9 ] = ( n14 * n23 * n41 - n13 * n24 * n41 - n14 * n21 * n43 + n11 * n24 * n43 + n13 * n21 * n44 - n11 * n23 * n44 ) * detInv;
te[ 10 ] = ( n12 * n24 * n41 - n14 * n22 * n41 + n14 * n21 * n42 - n11 * n24 * n42 - n12 * n21 * n44 + n11 * n22 * n44 ) * detInv;
te[ 11 ] = ( n13 * n22 * n41 - n12 * n23 * n41 - n13 * n21 * n42 + n11 * n23 * n42 + n12 * n21 * n43 - n11 * n22 * n43 ) * detInv;
te[ 12 ] = t14 * detInv;
te[ 13 ] = ( n13 * n24 * n31 - n14 * n23 * n31 + n14 * n21 * n33 - n11 * n24 * n33 - n13 * n21 * n34 + n11 * n23 * n34 ) * detInv;
te[ 14 ] = ( n14 * n22 * n31 - n12 * n24 * n31 - n14 * n21 * n32 + n11 * n24 * n32 + n12 * n21 * n34 - n11 * n22 * n34 ) * detInv;
te[ 15 ] = ( n12 * n23 * n31 - n13 * n22 * n31 + n13 * n21 * n32 - n11 * n23 * n32 - n12 * n21 * n33 + n11 * n22 * n33 ) * detInv;
return this;
}
scale( v ) {
const te = this.elements;
const x = v.x, y = v.y, z = v.z;
te[ 0 ] *= x; te[ 4 ] *= y; te[ 8 ] *= z;
te[ 1 ] *= x; te[ 5 ] *= y; te[ 9 ] *= z;
te[ 2 ] *= x; te[ 6 ] *= y; te[ 10 ] *= z;
te[ 3 ] *= x; te[ 7 ] *= y; te[ 11 ] *= z;
return this;
}
getMaxScaleOnAxis() {
const te = this.elements;
const scaleXSq = te[ 0 ] * te[ 0 ] + te[ 1 ] * te[ 1 ] + te[ 2 ] * te[ 2 ];
const scaleYSq = te[ 4 ] * te[ 4 ] + te[ 5 ] * te[ 5 ] + te[ 6 ] * te[ 6 ];
const scaleZSq = te[ 8 ] * te[ 8 ] + te[ 9 ] * te[ 9 ] + te[ 10 ] * te[ 10 ];
return Math.sqrt( Math.max( scaleXSq, scaleYSq, scaleZSq ) );
}
makeTranslation( x, y, z ) {
if ( x.isVector3 ) {
this.set(
1, 0, 0, x.x,
0, 1, 0, x.y,
0, 0, 1, x.z,
0, 0, 0, 1
);
} else {
this.set(
1, 0, 0, x,
0, 1, 0, y,
0, 0, 1, z,
0, 0, 0, 1
);
}
return this;
}
makeRotationX( theta ) {
const c = Math.cos( theta ), s = Math.sin( theta );
this.set(
1, 0, 0, 0,
0, c, - s, 0,
0, s, c, 0,
0, 0, 0, 1
);
return this;
}
makeRotationY( theta ) {
const c = Math.cos( theta ), s = Math.sin( theta );
this.set(
c, 0, s, 0,
0, 1, 0, 0,
- s, 0, c, 0,
0, 0, 0, 1
);
return this;
}
makeRotationZ( theta ) {
const c = Math.cos( theta ), s = Math.sin( theta );
this.set(
c, - s, 0, 0,
s, c, 0, 0,
0, 0, 1, 0,
0, 0, 0, 1
);
return this;
}
makeRotationAxis( axis, angle ) {
const c = Math.cos( angle );
const s = Math.sin( angle );
const t = 1 - c;
const x = axis.x, y = axis.y, z = axis.z;
const tx = t * x, ty = t * y;
this.set(
tx * x + c, tx * y - s * z, tx * z + s * y, 0,
tx * y + s * z, ty * y + c, ty * z - s * x, 0,
tx * z - s * y, ty * z + s * x, t * z * z + c, 0,
0, 0, 0, 1
);
return this;
}
makeScale( x, y, z ) {
this.set(
x, 0, 0, 0,
0, y, 0, 0,
0, 0, z, 0,
0, 0, 0, 1
);
return this;
}
makeShear( xy, xz, yx, yz, zx, zy ) {
this.set(
1, yx, zx, 0,
xy, 1, zy, 0,
xz, yz, 1, 0,
0, 0, 0, 1
);
return this;
}
compose( position, quaternion, scale ) {
const te = this.elements;
const x = quaternion._x, y = quaternion._y, z = quaternion._z, w = quaternion._w;
const x2 = x + x,	y2 = y + y, z2 = z + z;
const xx = x * x2, xy = x * y2, xz = x * z2;
const yy = y * y2, yz = y * z2, zz = z * z2;
const wx = w * x2, wy = w * y2, wz = w * z2;
const sx = scale.x, sy = scale.y, sz = scale.z;
te[ 0 ] = ( 1 - ( yy + zz ) ) * sx;
te[ 1 ] = ( xy + wz ) * sx;
te[ 2 ] = ( xz - wy ) * sx;
te[ 3 ] = 0;
te[ 4 ] = ( xy - wz ) * sy;
te[ 5 ] = ( 1 - ( xx + zz ) ) * sy;
te[ 6 ] = ( yz + wx ) * sy;
te[ 7 ] = 0;
te[ 8 ] = ( xz + wy ) * sz;
te[ 9 ] = ( yz - wx ) * sz;
te[ 10 ] = ( 1 - ( xx + yy ) ) * sz;
te[ 11 ] = 0;
te[ 12 ] = position.x;
te[ 13 ] = position.y;
te[ 14 ] = position.z;
te[ 15 ] = 1;
return this;
}
decompose( position, quaternion, scale ) {
const te = this.elements;
let sx = _v1$5.set( te[ 0 ], te[ 1 ], te[ 2 ] ).length();
const sy = _v1$5.set( te[ 4 ], te[ 5 ], te[ 6 ] ).length();
const sz = _v1$5.set( te[ 8 ], te[ 9 ], te[ 10 ] ).length();
const det = this.determinant();
if ( det < 0 ) sx = - sx;
position.x = te[ 12 ];
position.y = te[ 13 ];
position.z = te[ 14 ];
_m1$4.copy( this );
const invSX = 1 / sx;
const invSY = 1 / sy;
const invSZ = 1 / sz;
_m1$4.elements[ 0 ] *= invSX;
_m1$4.elements[ 1 ] *= invSX;
_m1$4.elements[ 2 ] *= invSX;
_m1$4.elements[ 4 ] *= invSY;
_m1$4.elements[ 5 ] *= invSY;
_m1$4.elements[ 6 ] *= invSY;
_m1$4.elements[ 8 ] *= invSZ;
_m1$4.elements[ 9 ] *= invSZ;
_m1$4.elements[ 10 ] *= invSZ;
quaternion.setFromRotationMatrix( _m1$4 );
scale.x = sx;
scale.y = sy;
scale.z = sz;
return this;
}
makePerspective( left, right, top, bottom, near, far, coordinateSystem = WebGLCoordinateSystem ) {
const te = this.elements;
const x = 2 * near / ( right - left );
const y = 2 * near / ( top - bottom );
const a = ( right + left ) / ( right - left );
const b = ( top + bottom ) / ( top - bottom );
let c, d;
if ( coordinateSystem === WebGLCoordinateSystem ) {
c = - ( far + near ) / ( far - near );
d = ( - 2 * far * near ) / ( far - near );
} else if ( coordinateSystem === WebGPUCoordinateSystem ) {
c = - far / ( far - near );
d = ( - far * near ) / ( far - near );
} else {
throw new Error( 'THREE.Matrix4.makePerspective(): Invalid coordinate system: ' + coordinateSystem );
}
te[ 0 ] = x;	te[ 4 ] = 0;	te[ 8 ] = a; 	te[ 12 ] = 0;
te[ 1 ] = 0;	te[ 5 ] = y;	te[ 9 ] = b; 	te[ 13 ] = 0;
te[ 2 ] = 0;	te[ 6 ] = 0;	te[ 10 ] = c; 	te[ 14 ] = d;
te[ 3 ] = 0;	te[ 7 ] = 0;	te[ 11 ] = - 1;	te[ 15 ] = 0;
return this;
}
makeOrthographic( left, right, top, bottom, near, far, coordinateSystem = WebGLCoordinateSystem ) {
const te = this.elements;
const w = 1.0 / ( right - left );
const h = 1.0 / ( top - bottom );
const p = 1.0 / ( far - near );
const x = ( right + left ) * w;
const y = ( top + bottom ) * h;
let z, zInv;
if ( coordinateSystem === WebGLCoordinateSystem ) {
z = ( far + near ) * p;
zInv = - 2 * p;
} else if ( coordinateSystem === WebGPUCoordinateSystem ) {
z = near * p;
zInv = - 1 * p;
} else {
throw new Error( 'THREE.Matrix4.makeOrthographic(): Invalid coordinate system: ' + coordinateSystem );
}
te[ 0 ] = 2 * w;	te[ 4 ] = 0;		te[ 8 ] = 0; 		te[ 12 ] = - x;
te[ 1 ] = 0; 		te[ 5 ] = 2 * h;	te[ 9 ] = 0; 		te[ 13 ] = - y;
te[ 2 ] = 0; 		te[ 6 ] = 0;		te[ 10 ] = zInv;	te[ 14 ] = - z;
te[ 3 ] = 0; 		te[ 7 ] = 0;		te[ 11 ] = 0;		te[ 15 ] = 1;
return this;
}
equals( matrix ) {
const te = this.elements;
const me = matrix.elements;
for ( let i = 0; i < 16; i ++ ) {
if ( te[ i ] !== me[ i ] ) return false;
}
return true;
}
fromArray( array, offset = 0 ) {
for ( let i = 0; i < 16; i ++ ) {
this.elements[ i ] = array[ i + offset ];
}
return this;
}
toArray( array = [], offset = 0 ) {
const te = this.elements;
array[ offset ] = te[ 0 ];
array[ offset + 1 ] = te[ 1 ];
array[ offset + 2 ] = te[ 2 ];
array[ offset + 3 ] = te[ 3 ];
array[ offset + 4 ] = te[ 4 ];
array[ offset + 5 ] = te[ 5 ];
array[ offset + 6 ] = te[ 6 ];
array[ offset + 7 ] = te[ 7 ];
array[ offset + 8 ] = te[ 8 ];
array[ offset + 9 ] = te[ 9 ];
array[ offset + 10 ] = te[ 10 ];
array[ offset + 11 ] = te[ 11 ];
array[ offset + 12 ] = te[ 12 ];
array[ offset + 13 ] = te[ 13 ];
array[ offset + 14 ] = te[ 14 ];
array[ offset + 15 ] = te[ 15 ];
return array;
}
}
const _v1$5 =   new Vector3();
const _m1$4 =   new Matrix4();
const _zero =   new Vector3( 0, 0, 0 );
const _one =   new Vector3( 1, 1, 1 );
const _x =   new Vector3();
const _y =   new Vector3();
const _z =   new Vector3();
const _matrix$2 =   new Matrix4();
const _quaternion$3 =   new Quaternion();
class Euler {
constructor( x = 0, y = 0, z = 0, order = Euler.DEFAULT_ORDER ) {
this.isEuler = true;
this._x = x;
this._y = y;
this._z = z;
this._order = order;
}
get x() {
return this._x;
}
set x( value ) {
this._x = value;
this._onChangeCallback();
}
get y() {
return this._y;
}
set y( value ) {
this._y = value;
this._onChangeCallback();
}
get z() {
return this._z;
}
set z( value ) {
this._z = value;
this._onChangeCallback();
}
get order() {
return this._order;
}
set order( value ) {
this._order = value;
this._onChangeCallback();
}
set( x, y, z, order = this._order ) {
this._x = x;
this._y = y;
this._z = z;
this._order = order;
this._onChangeCallback();
return this;
}
clone() {
return new this.constructor( this._x, this._y, this._z, this._order );
}
copy( euler ) {
this._x = euler._x;
this._y = euler._y;
this._z = euler._z;
this._order = euler._order;
this._onChangeCallback();
return this;
}
setFromRotationMatrix( m, order = this._order, update = true ) {
const te = m.elements;
const m11 = te[ 0 ], m12 = te[ 4 ], m13 = te[ 8 ];
const m21 = te[ 1 ], m22 = te[ 5 ], m23 = te[ 9 ];
const m31 = te[ 2 ], m32 = te[ 6 ], m33 = te[ 10 ];
switch ( order ) {
case 'XYZ':
this._y = Math.asin( clamp( m13, - 1, 1 ) );
if ( Math.abs( m13 ) < 0.9999999 ) {
this._x = Math.atan2( - m23, m33 );
this._z = Math.atan2( - m12, m11 );
} else {
this._x = Math.atan2( m32, m22 );
this._z = 0;
}
break;
case 'YXZ':
this._x = Math.asin( - clamp( m23, - 1, 1 ) );
if ( Math.abs( m23 ) < 0.9999999 ) {
this._y = Math.atan2( m13, m33 );
this._z = Math.atan2( m21, m22 );
} else {
this._y = Math.atan2( - m31, m11 );
this._z = 0;
}
break;
case 'ZXY':
this._x = Math.asin( clamp( m32, - 1, 1 ) );
if ( Math.abs( m32 ) < 0.9999999 ) {
this._y = Math.atan2( - m31, m33 );
this._z = Math.atan2( - m12, m22 );
} else {
this._y = 0;
this._z = Math.atan2( m21, m11 );
}
break;
case 'ZYX':
this._y = Math.asin( - clamp( m31, - 1, 1 ) );
if ( Math.abs( m31 ) < 0.9999999 ) {
this._x = Math.atan2( m32, m33 );
this._z = Math.atan2( m21, m11 );
} else {
this._x = 0;
this._z = Math.atan2( - m12, m22 );
}
break;
case 'YZX':
this._z = Math.asin( clamp( m21, - 1, 1 ) );
if ( Math.abs( m21 ) < 0.9999999 ) {
this._x = Math.atan2( - m23, m22 );
this._y = Math.atan2( - m31, m11 );
} else {
this._x = 0;
this._y = Math.atan2( m13, m33 );
}
break;
case 'XZY':
this._z = Math.asin( - clamp( m12, - 1, 1 ) );
if ( Math.abs( m12 ) < 0.9999999 ) {
this._x = Math.atan2( m32, m22 );
this._y = Math.atan2( m13, m11 );
} else {
this._x = Math.atan2( - m23, m33 );
this._y = 0;
}
break;
default:
console.warn( 'THREE.Euler: .setFromRotationMatrix() encountered an unknown order: ' + order );
}
this._order = order;
if ( update === true ) this._onChangeCallback();
return this;
}
setFromQuaternion( q, order, update ) {
_matrix$2.makeRotationFromQuaternion( q );
return this.setFromRotationMatrix( _matrix$2, order, update );
}
setFromVector3( v, order = this._order ) {
return this.set( v.x, v.y, v.z, order );
}
reorder( newOrder ) {
_quaternion$3.setFromEuler( this );
return this.setFromQuaternion( _quaternion$3, newOrder );
}
equals( euler ) {
return ( euler._x === this._x ) && ( euler._y === this._y ) && ( euler._z === this._z ) && ( euler._order === this._order );
}
fromArray( array ) {
this._x = array[ 0 ];
this._y = array[ 1 ];
this._z = array[ 2 ];
if ( array[ 3 ] !== undefined ) this._order = array[ 3 ];
this._onChangeCallback();
return this;
}
toArray( array = [], offset = 0 ) {
array[ offset ] = this._x;
array[ offset + 1 ] = this._y;
array[ offset + 2 ] = this._z;
array[ offset + 3 ] = this._order;
return array;
}
_onChange( callback ) {
this._onChangeCallback = callback;
return this;
}
_onChangeCallback() {}
*[ Symbol.iterator ]() {
yield this._x;
yield this._y;
yield this._z;
yield this._order;
}
}
class Layers {
constructor() {
this.mask = 1 | 0;
}
set( channel ) {
this.mask = ( 1 << channel | 0 ) >>> 0;
}
enable( channel ) {
this.mask |= 1 << channel | 0;
}
enableAll() {
this.mask = 0xffffffff | 0;
}
toggle( channel ) {
this.mask ^= 1 << channel | 0;
}
disable( channel ) {
this.mask &= ~ ( 1 << channel | 0 );
}
disableAll() {
this.mask = 0;
}
test( layers ) {
return ( this.mask & layers.mask ) !== 0;
}
isEnabled( channel ) {
return ( this.mask & ( 1 << channel | 0 ) ) !== 0;
}
}
let _object3DId = 0;
const _v1$4 =   new Vector3();
const _q1 =   new Quaternion();
const _m1$3 =   new Matrix4();
const _target =   new Vector3();
const _position$3 =   new Vector3();
const _scale$2 =   new Vector3();
const _quaternion$2 =   new Quaternion();
const _xAxis =   new Vector3( 1, 0, 0 );
const _yAxis =   new Vector3( 0, 1, 0 );
const _zAxis =   new Vector3( 0, 0, 1 );
const _addedEvent = { type: 'added' };
const _removedEvent = { type: 'removed' };
const _childaddedEvent = { type: 'childadded', child: null };
const _childremovedEvent = { type: 'childremoved', child: null };
class Object3D extends EventDispatcher {
constructor() {
super();
this.isObject3D = true;
Object.defineProperty( this, 'id', { value: _object3DId ++ } );
this.uuid = generateUUID();
this.name = '';
this.type = 'Object3D';
this.parent = null;
this.children = [];
this.up = Object3D.DEFAULT_UP.clone();
const position = new Vector3();
const rotation = new Euler();
const quaternion = new Quaternion();
const scale = new Vector3( 1, 1, 1 );
function onRotationChange() {
quaternion.setFromEuler( rotation, false );
}
function onQuaternionChange() {
rotation.setFromQuaternion( quaternion, undefined, false );
}
rotation._onChange( onRotationChange );
quaternion._onChange( onQuaternionChange );
Object.defineProperties( this, {
position: {
configurable: true,
enumerable: true,
value: position
},
rotation: {
configurable: true,
enumerable: true,
value: rotation
},
quaternion: {
configurable: true,
enumerable: true,
value: quaternion
},
scale: {
configurable: true,
enumerable: true,
value: scale
},
modelViewMatrix: {
value: new Matrix4()
},
normalMatrix: {
value: new Matrix3()
}
} );
this.matrix = new Matrix4();
this.matrixWorld = new Matrix4();
this.matrixAutoUpdate = Object3D.DEFAULT_MATRIX_AUTO_UPDATE;
this.matrixWorldAutoUpdate = Object3D.DEFAULT_MATRIX_WORLD_AUTO_UPDATE;
this.matrixWorldNeedsUpdate = false;
this.layers = new Layers();
this.visible = true;
this.castShadow = false;
this.receiveShadow = false;
this.frustumCulled = true;
this.renderOrder = 0;
this.animations = [];
this.userData = {};
}
applyMatrix4( matrix ) {
if ( this.matrixAutoUpdate ) this.updateMatrix();
this.matrix.premultiply( matrix );
this.matrix.decompose( this.position, this.quaternion, this.scale );
}
applyQuaternion( q ) {
this.quaternion.premultiply( q );
return this;
}
setRotationFromAxisAngle( axis, angle ) {
this.quaternion.setFromAxisAngle( axis, angle );
}
setRotationFromEuler( euler ) {
this.quaternion.setFromEuler( euler, true );
}
setRotationFromMatrix( m ) {
this.quaternion.setFromRotationMatrix( m );
}
setRotationFromQuaternion( q ) {
this.quaternion.copy( q );
}
rotateOnAxis( axis, angle ) {
_q1.setFromAxisAngle( axis, angle );
this.quaternion.multiply( _q1 );
return this;
}
rotateOnWorldAxis( axis, angle ) {
_q1.setFromAxisAngle( axis, angle );
this.quaternion.premultiply( _q1 );
return this;
}
rotateX( angle ) {
return this.rotateOnAxis( _xAxis, angle );
}
rotateY( angle ) {
return this.rotateOnAxis( _yAxis, angle );
}
rotateZ( angle ) {
return this.rotateOnAxis( _zAxis, angle );
}
translateOnAxis( axis, distance ) {
_v1$4.copy( axis ).applyQuaternion( this.quaternion );
this.position.add( _v1$4.multiplyScalar( distance ) );
return this;
}
translateX( distance ) {
return this.translateOnAxis( _xAxis, distance );
}
translateY( distance ) {
return this.translateOnAxis( _yAxis, distance );
}
translateZ( distance ) {
return this.translateOnAxis( _zAxis, distance );
}
localToWorld( vector ) {
this.updateWorldMatrix( true, false );
return vector.applyMatrix4( this.matrixWorld );
}
worldToLocal( vector ) {
this.updateWorldMatrix( true, false );
return vector.applyMatrix4( _m1$3.copy( this.matrixWorld ).invert() );
}
lookAt( x, y, z ) {
if ( x.isVector3 ) {
_target.copy( x );
} else {
_target.set( x, y, z );
}
const parent = this.parent;
this.updateWorldMatrix( true, false );
_position$3.setFromMatrixPosition( this.matrixWorld );
if ( this.isCamera || this.isLight ) {
_m1$3.lookAt( _position$3, _target, this.up );
} else {
_m1$3.lookAt( _target, _position$3, this.up );
}
this.quaternion.setFromRotationMatrix( _m1$3 );
if ( parent ) {
_m1$3.extractRotation( parent.matrixWorld );
_q1.setFromRotationMatrix( _m1$3 );
this.quaternion.premultiply( _q1.invert() );
}
}
add( object ) {
if ( arguments.length > 1 ) {
for ( let i = 0; i < arguments.length; i ++ ) {
this.add( arguments[ i ] );
}
return this;
}
if ( object === this ) {
console.error( 'THREE.Object3D.add: object can\'t be added as a child of itself.', object );
return this;
}
if ( object && object.isObject3D ) {
object.removeFromParent();
object.parent = this;
this.children.push( object );
object.dispatchEvent( _addedEvent );
_childaddedEvent.child = object;
this.dispatchEvent( _childaddedEvent );
_childaddedEvent.child = null;
} else {
console.error( 'THREE.Object3D.add: object not an instance of THREE.Object3D.', object );
}
return this;
}
remove( object ) {
if ( arguments.length > 1 ) {
for ( let i = 0; i < arguments.length; i ++ ) {
this.remove( arguments[ i ] );
}
return this;
}
const index = this.children.indexOf( object );
if ( index !== - 1 ) {
object.parent = null;
this.children.splice( index, 1 );
object.dispatchEvent( _removedEvent );
_childremovedEvent.child = object;
this.dispatchEvent( _childremovedEvent );
_childremovedEvent.child = null;
}
return this;
}
removeFromParent() {
const parent = this.parent;
if ( parent !== null ) {
parent.remove( this );
}
return this;
}
clear() {
return this.remove( ... this.children );
}
attach( object ) {
this.updateWorldMatrix( true, false );
_m1$3.copy( this.matrixWorld ).invert();
if ( object.parent !== null ) {
object.parent.updateWorldMatrix( true, false );
_m1$3.multiply( object.parent.matrixWorld );
}
object.applyMatrix4( _m1$3 );
object.removeFromParent();
object.parent = this;
this.children.push( object );
object.updateWorldMatrix( false, true );
object.dispatchEvent( _addedEvent );
_childaddedEvent.child = object;
this.dispatchEvent( _childaddedEvent );
_childaddedEvent.child = null;
return this;
}
getObjectById( id ) {
return this.getObjectByProperty( 'id', id );
}
getObjectByName( name ) {
return this.getObjectByProperty( 'name', name );
}
getObjectByProperty( name, value ) {
if ( this[ name ] === value ) return this;
for ( let i = 0, l = this.children.length; i < l; i ++ ) {
const child = this.children[ i ];
const object = child.getObjectByProperty( name, value );
if ( object !== undefined ) {
return object;
}
}
return undefined;
}
getObjectsByProperty( name, value, result = [] ) {
if ( this[ name ] === value ) result.push( this );
const children = this.children;
for ( let i = 0, l = children.length; i < l; i ++ ) {
children[ i ].getObjectsByProperty( name, value, result );
}
return result;
}
getWorldPosition( target ) {
this.updateWorldMatrix( true, false );
return target.setFromMatrixPosition( this.matrixWorld );
}
getWorldQuaternion( target ) {
this.updateWorldMatrix( true, false );
this.matrixWorld.decompose( _position$3, target, _scale$2 );
return target;
}
getWorldScale( target ) {
this.updateWorldMatrix( true, false );
this.matrixWorld.decompose( _position$3, _quaternion$2, target );
return target;
}
getWorldDirection( target ) {
this.updateWorldMatrix( true, false );
const e = this.matrixWorld.elements;
return target.set( e[ 8 ], e[ 9 ], e[ 10 ] ).normalize();
}
traverse( callback ) {
callback( this );
const children = this.children;
for ( let i = 0, l = children.length; i < l; i ++ ) {
children[ i ].traverse( callback );
}
}
traverseVisible( callback ) {
if ( this.visible === false ) return;
callback( this );
const children = this.children;
for ( let i = 0, l = children.length; i < l; i ++ ) {
children[ i ].traverseVisible( callback );
}
}
traverseAncestors( callback ) {
const parent = this.parent;
if ( parent !== null ) {
callback( parent );
parent.traverseAncestors( callback );
}
}
updateMatrix() {
this.matrix.compose( this.position, this.quaternion, this.scale );
this.matrixWorldNeedsUpdate = true;
}
updateMatrixWorld( force ) {
if ( this.matrixAutoUpdate ) this.updateMatrix();
if ( this.matrixWorldNeedsUpdate || force ) {
if ( this.matrixWorldAutoUpdate === true ) {
if ( this.parent === null ) {
this.matrixWorld.copy( this.matrix );
} else {
this.matrixWorld.multiplyMatrices( this.parent.matrixWorld, this.matrix );
}
}
this.matrixWorldNeedsUpdate = false;
force = true;
}
const children = this.children;
for ( let i = 0, l = children.length; i < l; i ++ ) {
const child = children[ i ];
child.updateMatrixWorld( force );
}
}
updateWorldMatrix( updateParents, updateChildren ) {
const parent = this.parent;
if ( updateParents === true && parent !== null ) {
parent.updateWorldMatrix( true, false );
}
if ( this.matrixAutoUpdate ) this.updateMatrix();
if ( this.matrixWorldAutoUpdate === true ) {
if ( this.parent === null ) {
this.matrixWorld.copy( this.matrix );
} else {
this.matrixWorld.multiplyMatrices( this.parent.matrixWorld, this.matrix );
}
}
if ( updateChildren === true ) {
const children = this.children;
for ( let i = 0, l = children.length; i < l; i ++ ) {
const child = children[ i ];
child.updateWorldMatrix( false, true );
}
}
}
}
const tmp =   new Vector3();
function equals( p1, p2 ) {
return p1.x === p2.x && p1.y === p2.y;
}
function toJSON( shapes, data ) {
data.shapes = [];
if ( Array.isArray( shapes ) ) {
for ( let i = 0, l = shapes.length; i < l; i ++ ) {
const shape = shapes[ i ];
data.shapes.push( shape.uuid );
}
} else {
data.shapes.push( shapes.uuid );
}
return data;
}
Euler.DEFAULT_ORDER = 'XYZ';
Object3D.DEFAULT_UP = /*@__PURE__*/ new Vector3( 0, 1, 0 );
Object3D.DEFAULT_MATRIX_AUTO_UPDATE = true;
Object3D.DEFAULT_MATRIX_WORLD_AUTO_UPDATE = true;
return{Vector3,Quaternion,Euler,Matrix4,Object3D};})();
const {decodeMocap,sampleClip,loadMocap}=(()=>{const PARENT = { hips: null, spine: "hips", chest: "spine", upperChest: "chest", neck: "upperChest", head: "neck",
leftShoulder: "upperChest", leftUpperArm: "leftShoulder", leftLowerArm: "leftUpperArm", leftHand: "leftLowerArm",
rightShoulder: "upperChest", rightUpperArm: "rightShoulder", rightLowerArm: "rightUpperArm", rightHand: "rightLowerArm" };
const b64 = s => { const bin = atob(s), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return new Int16Array(u.buffer); };
async function loadMocap(url) {
const j = typeof url === "string" ? await (await fetch(url)).json() : url;
return decodeMocap(j);
}
function decodeMocap(j) {
const bones = j.bones, B = bones.length, idx = Object.fromEntries(bones.map((b, i) => [b, i]));
const par = bones.map(b => { let p = PARENT[b]; while (p && idx[p] == null) p = PARENT[p]; return p ? idx[p] : -1; });
const clips = {};
for (const [k, c] of Object.entries(j.clips)) {
const qi = b64(c.q), pi = b64(c.p), n = c.n;
const W = new Float32Array(n * B * 4), Lq = new Float32Array(n * B * 4), P = new Float32Array(n * 3);
const q = new THREE.Quaternion(), pq = new THREE.Quaternion();
for (let f = 0; f < n; f++) {
for (let b = 0; b < B; b++) { const o = (f * B + b) * 3, x = qi[o] / 32767, y = qi[o + 1] / 32767, z = qi[o + 2] / 32767; const w = Math.sqrt(Math.max(0, 1 - x * x - y * y - z * z)); W.set([x, y, z, w], (f * B + b) * 4); }
for (let b = 0; b < B; b++) {
q.fromArray(W, (f * B + b) * 4);
if (par[b] >= 0) { pq.fromArray(W, (f * B + par[b]) * 4).invert(); q.premultiply(pq); }
q.normalize().toArray(Lq, (f * B + b) * 4);
}
for (let a = 0; a < 3; a++) P[f * 3 + a] = pi[f * 3 + a] / 10000;
}
for (let f = 1; f < n; f++) for (let b = 0; b < B; b++) { const o = (f * B + b) * 4, p = ((f - 1) * B + b) * 4; if (Lq[o] * Lq[p] + Lq[o + 1] * Lq[p + 1] + Lq[o + 2] * Lq[p + 2] + Lq[o + 3] * Lq[p + 3] < 0) for (let a = 0; a < 4; a++) Lq[o + a] = -Lq[o + a]; }
clips[k] = { ...c, q: Lq, p: P, n, B };
if (c.type === "idle") {
const Mq = new Float32Array(Lq.length), Mp = new Float32Array(P.length), sw = bones.map(b => idx[b.replace(/^left/, "R#").replace(/^right/, "left").replace(/^R#/, "right")] ?? idx[b]);
for (let f = 0; f < n; f++) { for (let b = 0; b < B; b++) { const o = (f * B + sw[b]) * 4, d = (f * B + b) * 4; Mq[d] = Lq[o]; Mq[d + 1] = -Lq[o + 1]; Mq[d + 2] = -Lq[o + 2]; Mq[d + 3] = Lq[o + 3]; }
Mp[f * 3] = -P[f * 3]; Mp[f * 3 + 1] = P[f * 3 + 1]; Mp[f * 3 + 2] = P[f * 3 + 2]; }
clips[k + "_m"] = { ...c, q: Mq, p: Mp, n, B, mirror: true };
}
}
return { bones, idx, clips };
}
const _a = new THREE.Quaternion(), _b = new THREE.Quaternion();
function sampleClip(lib, clip, u, out, pos) {
const n = clip.n, B = clip.B, x = ((u % 1) + 1) % 1 * n, f0 = Math.floor(x) % n, f1 = (f0 + 1) % n, w = x - Math.floor(x);
for (let b = 0; b < B; b++) {
const name = lib.bones[b], q = out[name] || (out[name] = new THREE.Quaternion());
_a.fromArray(clip.q, (f0 * B + b) * 4); _b.fromArray(clip.q, (f1 * B + b) * 4); q.slerpQuaternions(_a, _b, w);
}
if (pos) { const p = clip.p; pos.set(p[f0 * 3] * (1 - w) + p[f1 * 3] * w, p[f0 * 3 + 1] * (1 - w) + p[f1 * 3 + 1] * w, p[f0 * 3 + 2] * (1 - w) + p[f1 * 3 + 2] * w); }
return out;
}

return{decodeMocap,sampleClip,loadMocap};})();
const {AoiMotion,EMOTIONS,Spr,relaxPose,FING}=(()=>{class AoiRobe{constructor(){this.ok=false;}}const hideCoveredLegs=()=>{};const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const sstep = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const wrapA = a => Math.atan2(Math.sin(a), Math.cos(a));
const _v = [...Array(10)].map(() => new THREE.Vector3()), _q = [...Array(6)].map(() => new THREE.Quaternion()), _e = new THREE.Euler(), _m = new THREE.Matrix4();
const UP = new THREE.Vector3(0, 1, 0);
class Spr {
constructor(v = 0, w = 6) { this.v = v; this.d = 0; this.t = v; this.w = w; }
step(dt, w = this.w) { const x = this.v - this.t, c = this.d + w * x, e = Math.exp(-w * dt); this.v = this.t + (x + c * dt) * e; this.d = (this.d - c * w * dt) * e; return this.v; }
set(v) { this.v = this.t = v; this.d = 0; }
}
function rng(seed) { let a = seed >>> 0 || 1; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const wob = (t, s) => .55 * Math.sin(t * .31 + s) + .3 * Math.sin(t * .73 + s * 2.3) + .15 * Math.sin(t * 1.61 + s * 4.1);
const KV = {}; { const rows = { a: "アカガサザタダナハバパマヤラワャァヮ", i: "イキギシジチヂニヒビピミリィ", u: "ウクグスズツヅヌフブプムユルュゥヴ", e: "エケゲセゼテデネヘベペメレェ", o: "オコゴソゾトドノホボポモヨロヲョォ" }; for (const [v, s] of Object.entries(rows)) for (const c of s) KV[c] = v; }
const LIP = new Set("マミムメモバビブベボパピプペポ");
function timelineFromKana(kana, dur, { pre = .05, post = .12 } = {}) {
const ms = []; let phrase = true, ph = [];
for (const c of kana || "") {
if (c === "/") { phrase = true; continue; }
if (c === "、" || c === "，" || c === "。") { ms.push({ v: "pau", w: 1.8 }); phrase = true; continue; }
if ("ャュョァィゥェォヮ".includes(c) && ms.length && ms[ms.length - 1].v !== "pau") { ms[ms.length - 1].v = KV[c]; continue; }
const m = c === "ー" ? { v: ms.length ? ms[ms.length - 1].v : "a", w: 1 } : c === "ッ" ? { v: "cl", w: .8 } : c === "ン" ? { v: "N", w: .9 } : KV[c] ? { v: KV[c], w: 1, c: LIP.has(c) ? 1 : 0 } : null;
if (!m) continue; if (phrase) { m.ph = 1; phrase = false; } ms.push(m);
}
const W = ms.reduce((s, m) => s + m.w, 0) || 1, k = Math.max(.1, dur - pre - post) / W; let t = pre; const out = { m: [], b: [], p: [], d: dur };
for (const m of ms) { if (m.ph) { out.p.push(t); out.b.push(t + k * .5); } out.m.push([+t.toFixed(3), +(m.w * k).toFixed(3), m.v, m.c || 0]); t += m.w * k; }
return out;
}
function timelineFromText(text, dur) {
const K = "アイウエオカキクケコサシスセソタチツテトナニヌネノマミムメモ"; let s = "";
for (const c of text || "") { if ("、。，．！？!?…".includes(c)) s += "、"; else if (/\s/.test(c)) s += "/"; else if (KV[c] || "ンッー".includes(c)) s += c; else s += K[c.charCodeAt(0) % K.length]; }
return timelineFromKana(s, dur);
}
const G_RULES = [
["deictic", "this", /これ(?!から|まで)|この|ここ(?!ろ)|こちら|こっち/, /コレ(?!カラ|マデ)|コノ|ココ(?!ロ)|コチラ|コッチ/],
["deictic", "that", /あれ|あそこ|あちら|あっち|あの(?![、，…])/, /アレ(?!ル)|アソコ|アチラ|アッチ|アノ(?![、，])/],
["iconic", "small", /小さ|ちいさ|ちっちゃ|細か|こまか|細い|ほそい|微小|短い|みじかい/, /(?:^|[/、])(?:チイサ|チッチャ|コマカ|ホソ[イクナ]|ミジカ)/],
["iconic", "large", /大き|おおき|広い|広く|広が|(?<![ぁ-ん])ひろい|(?<![ぁ-ん])ひろが|巨大/, /(?:^|[/、])(?:オオキ|オッキ|ヒロ[イクガ]|キョダイ)/],
["iconic", "tall", /高い|高く|(?<![ぁ-ん])たか[いく]|そびえ/, /(?:^|[/、])(?:タカ[イク]|ソビエ)/],
["iconic", "long", /長い|長く|(?<![ぁ-ん])なが[いく]/, /(?:^|[/、])ナガ[イク]/],
["iconic", "round", /丸い|丸く|(?<![ぁ-ん])まる[いく]/, /(?:^|[/、])マル[イク]/],
["metaphoric", "contrast", /(?:^|[、。！？\s])(?:でも|けれど|けど|しかし)|一方|ではなく|じゃなく|逆に|違う|違い|ちがう|ちがい|比べ|くらべ|かわりに|よりも/, /(?:^|[、/])(?:デモ|ケレド|シカシ)|イッポ[オウ]|デワナ[クイ]|ジャナク|ギャクニ|チガ[ウイッ]|クラベ|カワリニ|ヨリモ/],
["beat", "", /とても|すごい|すごく|本当|ほんとう|必ず|かならず|一番|いちばん|絶対|ぜったい|大事|だいじ|大切|たいせつ|まさに|全部|ぜんぶ|もっと|まったく|全く|[！!]/, /トテモ|スゴ[イク]|ホント[オウ]|カナラズ|イチバン|ゼッタイ|ダイジ|タイセツ|マサニ|ゼンブ|モット|(?:^|[/、])マッタク/],
];
const G_PRI = { deictic: 4, iconic: 3, metaphoric: 2, beat: 1 };
function _kanaClock(kana, tl, dur) {
const raw = (kana || "").replace(/['_]/g, ""), at = []; let n = 0;
for (const c of raw) { at.push(n); if (c === "/") continue; if ("、，。".includes(c)) { n++; continue; } if ("ャュョァィゥェォヮ".includes(c)) continue; if (c === "ー" || c === "ッ" || c === "ン" || KV[c]) n++; }
const M = tl?.m || [], d = tl?.d || dur;
return { s: raw, time: i => { const k = at[Math.min(i, at.length - 1)] ?? 0; if (M.length >= n && M[k]) return M[k][0]; return .05 + (d - .17) * k / Math.max(1, n); } };
}
function _textClock(text, tl, dur) {
const s = text || "", at = []; let n = 0;
for (const c of s) { at.push(n); n += /[、。，．！？!?…]/.test(c) ? 1.8 : /[ゃゅょぁぃぅぇぉゎ]/.test(c) ? 0 : /[一-鿿々]/.test(c) ? 1.7 : /\s/.test(c) ? .2 : /[A-Za-z0-9]/.test(c) ? .6 : 1; }
const d = tl?.d || dur; return { s, time: i => .05 + (d - .17) * (at[Math.min(i, at.length - 1)] ?? 0) / Math.max(1, n) };
}
function inferGestures({ text = "", kana = "", timeline = null, dur = 3, ref = null } = {}) {
const useKana = !!(kana && kana.replace(/[^ァ-ヴー]/g, "").length > 2), C = useKana ? _kanaClock(kana, timeline, dur) : _textClock(text, timeline, dur), cand = [];
for (const [type, shape, reT, reK] of G_RULES) { const re = new RegExp((useKana ? reK : reT).source, "g"); let m;
while ((m = re.exec(C.s))) { const lead = m[0].search(/[^、。！？\s/]/), i = m.index + Math.max(0, lead); cand.push({ t: C.time(i), type, shape, i }); if (m[0].length === 0) re.lastIndex++; } }
const out = []; let dei = false, con = false;
for (const g of cand.sort((a, b) => G_PRI[b.type] - G_PRI[a.type] || a.t - b.t)) {
if (g.shape === "contrast") { if (con) continue; con = true; }
if (g.type === "deictic") { if (dei) continue; if (ref) { g.target = ref; } else if (g.shape === "this" && /ここ|ココ|こちら|コチラ/.test(C.s.slice(g.i, g.i + 3))) { g.target = null; } else continue; dei = true; }
if (out.some(o => Math.abs(o.t - g.t) < (g.type === "beat" || o.type === "beat" ? .7 : 1.3))) continue;
if (out.length >= 4) break;
const o = { t: +g.t.toFixed(2), type: g.type }; if (g.type === "iconic" || g.type === "metaphoric") o.shape = g.shape; if (g.type === "deictic") o.target = g.target; out.push(o);
}
return out.sort((a, b) => a.t - b.t);
}
function _normGestures(list, { text, kana, timeline, dur }) {
const out = []; let C = null;
for (const g0 of list || []) { if (!g0) continue; const g = { ...g0 }; g.type = { point: "deictic", pointing: "deictic", icon: "iconic", metaphor: "metaphoric" }[g.type] || g.type; if (!G_PRI[g.type]) continue;
if (g.t == null && g.word) { C ||= kana && /[ァ-ヴ]/.test(kana) && !/[ぁ-ん一-鿿]/.test(g.word) ? _kanaClock(kana, timeline, dur) : _textClock(text, timeline, dur); const i = C.s.indexOf(g.word); if (i < 0) continue; g.t = C.time(i); }
if (!(g.t >= 0)) continue; if (g.type === "iconic") g.shape ||= "small-round"; if (g.type === "metaphoric") g.shape ||= "present"; out.push(g); }
return out.sort((a, b) => a.t - b.t);
}
const VIS = { a: { aa: .6, oh: .08 }, i: { ih: .5, ee: .14 }, u: { ou: .42, ih: .06 }, e: { ee: .55, aa: .1 }, o: { oh: .58, ou: .1 }, N: { ou: .08 }, A: { aa: .1 }, I: { ih: .08 }, U: { ou: .08 }, E: { ee: .1 }, O: { oh: .1 } };
const MOUTH = ["aa", "ih", "ou", "ee", "oh"];
const CH = { smile: [["AoiSmileL", 1, 1], ["AoiSmileR", 1, -1]], squint: [["Fcl_EYE_Fun", 1]], lidLow: [["AoiLidLow", 1]], cheek: [["AoiCheek", 1]], browUp: [["AoiBrowUpL", 1, 1], ["AoiBrowUpR", 1, -1]], browSad: [["Fcl_BRW_Sorrow", 1]], browJoy: [["AoiBrowJoyL", 1, 1], ["AoiBrowJoyR", 1, -1]], wide: [["Fcl_EYE_Spread", 1]], eyeSad: [["Fcl_EYE_Sorrow", 1]] };
const CH_FB = { smile: [["Fcl_MTH_Fun", 1]], browUp: [["Fcl_BRW_Surprised", 1]], browJoy: [["Fcl_BRW_Fun", 1]] };
const CHMAX = { squint: .2, lidLow: .62, cheek: 1 };
const FING = { open: { Index: .1, Middle: .12, Ring: .16, Little: .2 }, flat: { Index: .04, Middle: .04, Ring: .06, Little: .08 }, cup: { Index: .45, Middle: .5, Ring: .55, Little: .6 }, point: { Index: .02, Middle: 1.15, Ring: 1.2, Little: 1.25 }, pinch: { Index: .8, Middle: .95, Ring: 1.05, Little: 1.1 } };
const EMOTIONS = {
calm:     { smile: .14, squint: .02, lidLow: .1, cheek: .12, browJoy: .10 },
warm:     { smile: .3, squint: .05, lidLow: .3, cheek: .5, browJoy: .2 },
smile:    { smile: .48, squint: .08, lidLow: .48, cheek: .85, browJoy: .3 },
curious:  { smile: .08, browUp: .34, wide: .1 },
thinking: { lidLow: .16, browSad: .2, eyeSad: .05 },
concern:  { browSad: .42, eyeSad: .12, browUp: .06 },
surprise: { browUp: .62, wide: .32 },
};
const aoiYield = () => new Promise(r => (typeof requestAnimationFrame === "function" ? requestAnimationFrame(() => setTimeout(r, 0)) : setTimeout(r, 16)));
function warmAoi() { return null; }
function relaxPose(vrm) {
const N = n => vrm.humanoid.getNormalizedBoneNode(n);
for (const sd of ["left", "right"]) { const sg = sd === "left" ? 1 : -1;
N(sd + "UpperArm")?.rotation.set(-.06, sg * .06, sg * -1.3); N(sd + "LowerArm")?.rotation.set(0, sg * -.3, 0); N(sd + "Hand")?.rotation.set(.04, sg * .05, sg * .1); }
vrm.humanoid.update(); vrm.scene.updateMatrixWorld(true);
}
function addFaceMorphs() { return null; }
function nameMorphs() { return null; }
function softenEyeHighlight() { return null; }
function softenHair() { return null; }
function evenHairSheet() { return null; }
function softenSkin() { return null; }
function addCheekTint() { return null; }
const MOCAP_W = { hips: .85, spine: .85, chest: .85, upperChest: .85, neck: .22, head: .15, leftShoulder: .7, rightShoulder: .7, leftUpperArm: .9, rightUpperArm: .9, leftLowerArm: .85, rightLowerArm: .85, leftHand: .55, rightHand: .55 };
const IDLE_K = { "140_06": { arm: .4, torso: .7 }, "140_07": { arm: .45, torso: .75 } };
const TALK_BONES = ["spine", "chest", "upperChest", "neck", "leftShoulder", "rightShoulder"];
let _mocapShared = null;
class AoiMotion {
constructor(vrm, { match = false, shadow = true, root = null, seed = 0, reducedMotion = false, wind = .6, faceViewer = true, startCalm = 2.2, mocap = "auto", robe = true, groundAt = null, posture = "natural", uprightWeight = .38, quality = "auto", hairSoft = true, faceLight = 0, hideLegs = true } = {}) {
this._smOn = match; this._smShadow = shadow;
this.groundAt = groundAt;
{ const nav = typeof navigator !== "undefined" ? navigator : {}, weak = (nav.hardwareConcurrency || 8) <= 4 || (nav.deviceMemory || 8) <= 2;
this.q = { auto: !["high", "mid", "low"].includes(quality), tier: ["high", "mid", "low"].includes(quality) ? quality : weak ? "mid" : "high", ema: 1 / 60, slow: 0, fast: 0, n: 0, accR: 0, accS: 0 }; }
this.posture = posture === "upright" || posture === "formal" ? "upright" : "natural";
this.uprightW = clamp(+uprightWeight, 0, 1);
this.pz = this.posture === "upright"
? { ws: .3, sway: .4, lat: .2, mT: .15, mN: .1, mA: .35, mH: .15, tilt: .45, gest: .6, away: .45, chestUp: .02, shBack: .035 }
: { ws: 1, sway: 1, lat: .25, mT: 1, mN: 1, mA: 1, mH: 1, tilt: 1, gest: 1, away: 1, chestUp: 0, shBack: 0 };
this.vrm = vrm; this.root = root || vrm.scene; this.rand = seed ? rng(seed) : Math.random;
this.live = !reducedMotion; this.wind = wind; this.faceViewer = faceViewer; this.t = 0; this.calm = startCalm;
const H = vrm.humanoid; this.N = n => H.getNormalizedBoneNode(n);
this.bones = {}; for (const n of ["hips", "spine", "chest", "upperChest", "neck", "head", "leftShoulder", "rightShoulder", "leftUpperArm", "rightUpperArm", "leftLowerArm", "rightLowerArm", "leftHand", "rightHand", "leftUpperLeg", "rightUpperLeg", "leftLowerLeg", "rightLowerLeg", "leftFoot", "rightFoot", "leftToes", "rightToes"]) this.bones[n] = this.N(n);
this.fingers = []; for (const s of ["left", "right"]) for (const f of ["Index", "Middle", "Ring", "Little", "Thumb"]) for (const j of ["Metacarpal", "Proximal", "Intermediate", "Distal"]) { const b = this.N(s + f + j); if (b) this.fingers.push([b, s, f, j]); }
H.resetNormalizedPose(); this.root.updateMatrixWorld(true);
const B = this.bones, wp = (o, v) => o.getWorldPosition(v), rootInv = _m.copy(this.root.matrixWorld).invert();
const loc = o => wp(o, new THREE.Vector3()).applyMatrix4(rootInv);
this.rest = { hips: loc(B.hips), L: { up: loc(B.leftUpperLeg), foot: loc(B.leftFoot), toe: B.leftToes ? loc(B.leftToes) : null }, R: { up: loc(B.rightUpperLeg), foot: loc(B.rightFoot), toe: B.rightToes ? loc(B.rightToes) : null } };
this.rest.hip0 = B.hips.position.clone();
this.ankleH = (this.rest.L.foot.y + this.rest.R.foot.y) / 2; this.halfW = Math.abs(this.rest.L.foot.x - this.rest.R.foot.x) / 2;
this.legLen = this.rest.hips.y - this.ankleH; this.footLen = this.rest.L.toe ? Math.max(.06, this.rest.L.toe.z - this.rest.L.foot.z) : .12;
this.toeDy = this.rest.L.toe ? Math.max(0, this.rest.L.foot.y - this.rest.L.toe.y) : .05;
{ const rq = this.root.getWorldQuaternion(new THREE.Quaternion()), rqi = rq.clone().invert(); this.armRest = {};
for (const s of ["left", "right"]) { const ua = B[s + "UpperArm"], la = B[s + "LowerArm"], hd = B[s + "Hand"]; if (!ua || !la || !hd) continue;
const w = loc(hd), mid = this.N(s + "MiddleProximal"), th = this.N(s + "ThumbProximal") || this.N(s + "ThumbMetacarpal");
const f = (mid ? loc(mid).sub(w) : w.clone().sub(loc(la))).normalize();
const t = th ? loc(th).sub(w) : new THREE.Vector3(0, 0, 1); t.addScaledVector(f, -t.dot(f)).normalize();
const n = new THREE.Vector3().crossVectors(f, t); if (n.y > 0) n.negate();
const RL = rqi.clone().multiply(hd.getWorldQuaternion(new THREE.Quaternion()));
const fold = new THREE.Vector3(0, 0, 1).applyQuaternion(rq).applyQuaternion(ua.getWorldQuaternion(new THREE.Quaternion()).invert());
this.armRest[s] = { sh: loc(ua), f, n, b: new THREE.Vector3().crossVectors(f, n), RL, fold }; } }
this.scale = new THREE.Vector3(); this.root.getWorldScale(this.scale); this.sc = this.scale.x || 1; this.vs = vrm.scene.getWorldScale(new THREE.Vector3()).x || 1; this.hk = this.sc / this.vs;
const r0 = this.root;
this.pos = new THREE.Vector3(r0.position.x, r0.position.y, r0.position.z); this.vel = new THREE.Vector3(); this.goal = null; this.driven = false; this._last = this.pos.clone();
this.yaw = r0.rotation.y; this.faceYaw = null; this.speed = 0; this.k = 0;
this.feet = { L: this._foot(1), R: this._foot(-1) }; this.lastStep = "R"; this._placeFeet();
this.s = { br: 0, brP: 4.2, brU: 0, ws: new Spr(0, 1.6), wsHold: 3 + 4 * this.rand(), wsLvl: 0, lean: new Spr(0, 3), talk: new Spr(0, 3.2), listen: new Spr(0, 2.5), gest: new Spr(0, 5), point: new Spr(0, 4.5), bow: new Spr(0, 3), tilt: new Spr(0, 2), nod: new Spr(0, 9), armL: new Spr(0, 3.2), armR: new Spr(0, 3.2), armLz: new Spr(0, 3.2), armRz: new Spr(0, 3.2), beat: 0, beatSide: 1, hipY: new Spr(0, 7), turnLead: new Spr(0, 5) };
this.seedPh = this.rand() * 100;
this.gazeObj = new THREE.Object3D(); if (vrm.lookAt) vrm.lookAt.target = this.gazeObj;
this.look = { target: null, cur: new THREE.Vector3(0, 1.5, 3), sac: new THREE.Vector3(), sacT: .5, away: 0, awayDir: new THREE.Vector3(), awayT: 4 + 4 * this.rand(), hy: new Spr(0, 7), hp: new Spr(0, 7), last: new THREE.Vector3() };
this.blink = { next: 1.5 + this.rand() * 2, t: -1, amp: 1, dbl: 0, v: 0 };
this.face = { emo: "calm", emoW: new Spr(1, 3), hold: 0, ch: {}, mouth: Object.fromEntries(MOUTH.map(k => [k, new Spr(0, 26)])), spk: null, flash: 0 };
try { addFaceMorphs(vrm); } catch (e) { console.warn("addFaceMorphs", e); }
try { softenEyeHighlight(vrm); } catch (e) { console.warn("softenEyeHighlight", e); }
if (hairSoft) try { softenHair(vrm); softenSkin(vrm); evenHairSheet(vrm); } catch (e) { console.warn("softenHair", e); }
this._initFace();
this.springs = (vrm.springBoneManager?.joints ? [...vrm.springBoneManager.joints] : []).map(j => ({ j, g: j.settings.gravityDir.clone(), p: j.settings.gravityPower }));
for (const s of this.springs) if (/hair/i.test(s.j.bone?.name || "") && !s.j.__aoiStiff) { s.j.__aoiStiff = 1; s.j.settings.stiffness *= 1.5; s.j.settings.dragForce = Math.max(s.j.settings.dragForce, .6); }
this._sprInit = this.springs.map(({ j }) => j.__aoiInit ||= { m: j._initialLocalMatrix?.clone(), q: j._initialLocalRotation?.clone(), c: j._initialLocalChildPosition?.clone(), a: j._boneAxis?.clone() });
this._sprReset = false; this._fid = 0; this._vuFid = -1; this.stat = { vuSkip: 0, sprReset: 0, jump: 0 };
try { this._wrapVrmUpdate(); } catch (e) { console.warn("wrapVrmUpdate", e); }
this.pointing = null; this.bowing = null; this.listening = false; this.speaking = null;
this.robe = null; if (robe) { try { const r = new AoiRobe(vrm, { wind: wind * .7 }); if (r.ok) this.robe = r; } catch (e) { console.warn("AoiRobe", e); } }
this._robeReset = true;
if (this.robe && hideLegs) try { hideCoveredLegs(vrm, { keep: .12 }); } catch (e) { console.warn("hideCoveredLegs", e); }
this.faceLight = null; if (faceLight > 0) { const hd = this.N("head"); this.root.updateMatrixWorld(true); const hp = hd ? this.root.worldToLocal(hd.getWorldPosition(new THREE.Vector3())) : new THREE.Vector3(0, 1.45, 0);
const L = this.faceLight = new THREE.PointLight(0xfff0e4, faceLight * .3, 2.4, 2); L.name = "AoiFaceLight"; L.castShadow = false; L.position.set(hp.x + .12, hp.y + .1, hp.z + .55); this.root.add(L); }
try { this._fadeGuard(); } catch (e) { console.warn("fadeGuard", e); }
this.mc = null; this.mcW = new Spr(0, 1.2); this._mq = {}; this._mp = new THREE.Vector3(); this._mt = {}; this._phi = 0;
this.mi = { cur: "idle_a", t: 0, prev: null, pt: 0, x: 1 };
const use = lib => { if (lib?.clips) { this.mc = lib; const ids = Object.keys(lib.clips).filter(k => lib.clips[k].type === "idle"); this.mi.cur = ids[Math.floor(this.rand() * ids.length)] || ids[0]; this.mi.t = this.rand() * (lib.clips[this.mi.cur]?.sec || 1); } };
this.mcReady = Promise.resolve(null);
if (mocap && typeof mocap === "object") use(mocap.clips && mocap.bones && mocap.idx ? mocap : decodeMocap(mocap));
else if (mocap) { const url = mocap === "auto" ? new URL("./aoi_mocap.json", import.meta.url).href : mocap;
(_mocapShared ||= {})[url] ||= loadMocap(url).catch(e => { console.warn("aoi_mocap", e.message || e); return null; });
this.mcReady = _mocapShared[url].then(lib => { use(lib); return lib; }); }
try { relaxPose(vrm); } catch (e) { console.warn("relaxPose", e); }
}
_foot(side) { return { side, p: new THREE.Vector3(), yaw: 0, swing: null, heel: 0 }; }
_home(f, out, lead = 0) {
let sx = f.side * this.halfW * this.sc * 1.05 * (1 - .25 * clamp(this.k, 0, 1)), fz = 0;     const c = Math.cos(this.yaw), s = Math.sin(this.yaw);
{ const fr = Math.max(0, -(this._cpc || 0) * f.side) * (1 - this.k); if (fr > .01 && !lead) { fz = (this._cpFz ?? .05) * fr * this.sc; sx += f.side * .014 * fr * this.sc; } }
const predict = this.driven && this._driveStopped ? 0 : lead;
const x = this.pos.x + sx * c + fz * s + this.vel.x * predict, z = this.pos.z - sx * s + fz * c + this.vel.z * predict;
out.set(x, (this.groundAt ? this.groundAt(x, z) : this.pos.y) + this.ankleH * this.sc, z);
return out;
}
_placeFeet() { for (const f of Object.values(this.feet)) { this._home(f, f.p); f.yaw = this.yaw + f.side * .1; f.swing = null; } }
_initFace() {
const em = this.vrm.expressionManager; this.morph = []; if (!em) return;
const meshes = []; this.vrm.scene.traverse(o => { if (o.isMesh && o.morphTargetDictionary && (o.morphTargetDictionary.Fcl_MTH_A != null || o.morphTargetDictionary.Fcl_EYE_Fun != null)) meshes.push(o); });
for (const [ch, list] of Object.entries(CH)) {
const find = l => { const b = []; for (const [name, w, sd] of l) for (const m of meshes) { const i = m.morphTargetDictionary?.[name]; if (i != null) b.push([m, i, w, sd || 0]); } return b; };
let binds = find(list); if (!binds.length && CH_FB[ch]) binds = find(CH_FB[ch]);
this.face.ch[ch] = { v: new Spr(0, 6), binds };
}
this.face.side = (this.rand() < .5 ? 1 : -1) * (.06 + .06 * this.rand()); this.face.asym = new Spr(this.face.side, 1.5); this.face.asymT = 2 + 4 * this.rand();
try { this.tint = addCheekTint(this.vrm); } catch (e) { console.warn("addCheekTint", e); this.tint = null; }
}
place(x, z, yaw = this.yaw) { this.pos.set(x, this.root.position.y, z); this.vel.set(0, 0, 0); this.goal = null; this.yaw = yaw; this.faceYaw = null; this._last.copy(this.pos); this._ySnap = true; this._apply(); this._placeFeet(); this._ySnap = true; this._robeReset = true; this._sprReset = true; this._turn = null; this.calm = Math.max(this.calm, .3); return this; }
teleport(x, z, yaw = this.yaw, { calm = .4 } = {}) { this.place(x, z, yaw); this.calm = Math.max(this.calm, calm); this.k = 0; this.speed = 0; return this; }
resetSprings() { this._sprReset = true; return this; }
_doSpringReset() {}
_springStep() {}
springGuard() {}
_wrapVrmUpdate() {}
walkTo(v) { this.goal = v ? new THREE.Vector3(v.x, this.pos.y, v.z) : null; this.driven = false; return this; }
drive(x, z) { this.driven = true; this.goal = null; this.pos.x = x; this.pos.z = z; return this; }
faceTo(yaw) { this.faceYaw = yaw; return this; }
lookAt(t) { this.look.target = t || null; return this; }
express(name, w = 1, sec = 2.5) { if (!EMOTIONS[name]) return this; this.face.emo = name; this.face.emoW.t = clamp(w, 0, 1.2); this.face.hold = sec; return this; }
listen(on = true) { this.listening = !!on; if (on) this.express("warm", .8, 1e9); else this.express("calm", 1, 0); return this; }
speak({ timeline = null, kana = "", text = "", dur = 3, clock = null, level = null, gesture = null, ref = null, autoGesture = true } = {}) {
const tl = timeline || (kana ? timelineFromKana(kana, dur) : timelineFromText(text, dur)); const t0 = this.t;
let gq = []; try { gq = gesture ? _normGestures(gesture, { text, kana, timeline: tl, dur }) : autoGesture ? inferGestures({ text, kana, timeline: tl, dur, ref: ref || this.look.target }) : []; } catch (e) { console.warn("gesture", e); }
this.speaking = { tl, clock: clock || (() => this.t - t0), level, i: 0, bi: 0, nb: 0, pi: 0, dur: tl.d || dur, startAway: this.rand() < .5, gq, xb: gq.filter(g => g.type === "beat").map(g => g.t + .05) };
this.lastGestures = gq;
this.listening = false; this.blink.next = Math.min(this.blink.next, .25 + this.rand() * .4);
if (this.rand() < .6) this.face.flash = .45;
if (this.face.emo === "calm" || this.face.hold <= 0) this.express("warm", .9, (tl.d || dur) + 1);
return this;
}
stopSpeaking() { this.speaking = null; return this; }
point(v, sec = 2.6) { this.pointing = { p: v.clone ? v.clone() : new THREE.Vector3(v.x, v.y, v.z), t: 0, sec, side: 0 }; return this; }
bow(kind = "eshaku") { const deg = kind === "keirei" ? 30 : kind === "saikeirei" ? 45 : 15; this.bowing = { a: deg * Math.PI / 180, t: 0, down: deg > 20 ? 1.15 : .8, hold: deg > 20 ? .8 : .45, up: deg > 20 ? 1.6 : 1.1 }; return this; }
get busy() { return !!(this.speaking || this.pointing || this.bowing); }
debug() { const f = this.feet; return `速さ ${this.speed.toFixed(2)}  足 L${f.L.swing ? "↑" : "_"} R${f.R.swing ? "↑" : "_"}  重心 ${this.s.ws.v.toFixed(2)}  ${this.speaking ? "話す" : this.listening ? "聞く" : ""}${this.bowing ? " 礼" : ""}${this.pointing ? " 指す" : ""}`; }
get quality() { return this.q.tier; }
set quality(v) { if (["high", "mid", "low"].includes(v)) { this.q.tier = v; this.q.auto = false; } else if (v === "auto") this.q.auto = true; }
_qTick(raw) {
const q = this.q; q.n++; if (!q.auto || !(raw > 0) || raw > .25) return;
q.ema += (raw - q.ema) * .05; const order = ["high", "mid", "low"], i = order.indexOf(q.tier);
if (q.ema > 1 / 36) { q.slow += raw; q.fast = 0; if (q.slow > 4 && i < 2) { q.tier = order[i + 1]; q.slow = 0; } }
else { q.slow = Math.max(0, q.slow - raw); if (q.ema < 1 / 56) { q.fast += raw; if (q.fast > 20 && i > 0) { q.tier = order[i - 1]; q.fast = 0; } } else q.fast = 0; }
}
_fadeGuard() {}
_sceneMatch() {}
update(dt, camera, { vrmUpdate = true } = {}) {
this._elapsed = Math.min(Math.max(dt, 0), .25); this._qTick(dt); dt = Math.min(dt, .05); if (dt <= 0) return; this._dt = dt; this.t += dt; this._fid++; const S = this.s;
if (this._fadingT != null && this.t - this._fadingT < .35 && this.blink.t < 0) this.blink.next = Math.max(this.blink.next, .35);
this._locomotion(dt, camera);
this._apply();
const cam = camera ? camera.getWorldPosition(this._cam || (this._cam = new THREE.Vector3())) : null;
this._body(dt);
this.root.updateMatrixWorld(true);
this._legs(dt);
this._arms(dt);
this._headEyes(dt, cam);
if (this._smOn) try { this._sceneMatch(); } catch (e) { if (!this._smErr) { this._smErr = 1; console.warn("sceneMatch", e); } }
this._faceTick(dt);
if (this.springs.length && this.live && this.calm <= 0 && this.wind) { const t = this.t, a = this.wind; for (const s of this.springs) { s.j.settings.gravityDir.set(s.g.x + .18 * a * Math.sin(t * .63 + s.g.y), s.g.y, s.g.z + .1 * a * Math.sin(t * .41)).normalize(); s.j.settings.gravityPower = Math.max(s.p, .05); } }
if (vrmUpdate) { this.vrm.update(dt); this.afterVrmUpdate(dt); }
if (this.calm > 0) { this.calm -= dt; this._robeReset = true; }
if (this._sprReset) { this._sprReset = false; this._doSpringReset(); this.stat.sprReset++; }
}
afterVrmUpdate(dt) {
if (!this.robe) return;
if (this._robeReset) { this.robe.reset(); this._robeReset = false; }
if (this.q.tier !== "high" && this.k < .15) { this.q.accR += dt;     const ev = this.q.tier === "low" || (typeof innerWidth === "number" && innerWidth < 768) ? 3 : 2; if (this.q.n % ev) return; dt = Math.min(this.q.accR, .066); this.q.accR = 0; }
if (this.q.accR > 0 && (this.q.tier === "high" || this.k >= .15)) { dt = Math.min(dt + this.q.accR, .066); this.q.accR = 0; }
this.robe.update(dt, { groundY: this.groundAt ? this.groundAt(this.pos.x, this.pos.z) : this.root.getWorldPosition(_v[9]).y, live: this.live });
}
_apply() { if (this.groundAt) { const F = this.feet, g = this.groundAt(this.pos.x, this.pos.z), gl = F ? Math.min(F.L.p.y, F.R.p.y) - this.ankleH * this.sc : g; const y = Math.min(g, gl + .02 * this.sc);
if (this._ySnap !== false || Math.abs(y - this.pos.y) > .5) { this.pos.y = y; this._ySnap = false; } else this.pos.y += (y - this.pos.y) * (1 - Math.exp(-11 * (this._dt || .016))); }
this.root.position.set(this.pos.x, this.pos.y, this.pos.z); this.root.rotation.y = this.yaw; }
_locomotion(dt, camera) {
const P = this.pos;
if (this.goal && !this.driven) {
const w = 2.6, n = Math.max(1, Math.ceil(dt / .02)), h = dt / n;
for (let i = 0; i < n; i++) { const m0 = Math.hypot(this.vel.x, this.vel.z); this.vel.x += (w * w * (this.goal.x - P.x) - 2 * w * this.vel.x) * h; this.vel.z += (w * w * (this.goal.z - P.z) - 2 * w * this.vel.z) * h; const m = Math.hypot(this.vel.x, this.vel.z), cap = Math.min(.85, m0 + 1.1 * h); if (m > cap) this.vel.multiplyScalar(cap / m); P.x += this.vel.x * h; P.z += this.vel.z * h; }
if (P.distanceTo(this.goal) < .03 && this.vel.length() < .05) { this.goal = null; this.vel.set(0, 0, 0); }
} else if (this.driven) {
const elapsed = this._elapsed || dt, vx = (P.x - this._last.x) / elapsed, vz = (P.z - this._last.z) / elapsed, a = 1 - Math.exp(-18 * dt);
this._driveStopped = Math.hypot(vx, vz) < .025;
this.vel.x += (vx - this.vel.x) * a; this.vel.z += (vz - this.vel.z) * a;
} else this.vel.multiplyScalar(Math.exp(-8 * dt));
if (Math.hypot(P.x - this._last.x, P.z - this._last.z) > 1.6) { this._last.copy(P); this._ySnap = true; this._apply(); this._placeFeet(); this._ySnap = true; this._robeReset = true; this._sprReset = true; this._turn = null; this.calm = Math.max(this.calm, .3); this.stat.jump++; }
this._last.copy(P);
this.speed = Math.hypot(this.vel.x, this.vel.z);
const kT = clamp((this.speed - .12) / .6, 0, 1); this.k += (kT - this.k) * (1 - Math.exp(-4 * dt));
let want = this.yaw;
if (this.speed > .25 && !this.pivot) want = Math.atan2(this.vel.x, this.vel.z);
else if (this.faceYaw != null) want = this.faceYaw;
else if (this.pointing) want = Math.atan2(this.pointing.p.x - P.x, this.pointing.p.z - P.z) * .5 + this._toCam(camera) * .5;
else if (this.faceViewer && camera) { const tc = this._toCam(camera); if (Math.abs(wrapA(tc - this.yaw)) > .5 || this.speaking || this.listening) want = tc; }
const d = wrapA(want - this.yaw), rate = this.speed > .25 ? 2.6 : 1.5;
const standing = this.speed < .2 && !this.goal && this.k < .75;
let tr = this._turn;
if (tr && (!standing || !this.live)) { tr = this._turn = null; for (const f of Object.values(this.feet)) if (f.swing?.fix) { f.swing.fix = false; } }
if (standing && this.live) {
if (tr && Math.abs(wrapA(want - tr.y1)) > .3) tr = this._turn = null;
if (!tr && Math.abs(d) > .09) {
const A = Math.abs(d), n = A < .4 ? 0 : A < 1.4 ? 2 : 4, lead = .14 + .1 * Math.min(1, A), stepT = .42;
tr = this._turn = { y0: this.yaw, y1: want, t: 0, lead, T: n ? n * stepT * .92 : .35 + .55 * A, n, i: 0, dir: Math.sign(d), stepT };
}
if (tr) { tr.y1 = want; tr.t += dt; const u = sstep((tr.t - tr.lead) / tr.T); this.yaw = tr.y0 + wrapA(tr.y1 - tr.y0) * u;
if (tr.t > tr.lead + tr.T + .05 && !this.feet.L.swing && !this.feet.R.swing) { this.yaw = tr.y1; this._turn = null; } }
else this.yaw += d * (1 - Math.exp(-2 * dt));
} else this.yaw += clamp(d * (1 - Math.exp(-3.2 * dt)), -rate * dt, rate * dt);
const rem = tr ? wrapA(tr.y1 - this.yaw) : d;
this._tw = (this._tw || 0) + ((this._turn && this._turn.n ? 1 : 0) - (this._tw || 0)) * (1 - Math.exp(-5 * dt));
this.s.turnLead.t = clamp(rem, -.9, .9); this.s.turnLead.step(dt, tr ? 7 : 5);
}
_turnStep(tr) {
const side = (tr.i % 2 === 0 ? 1 : -1) * tr.dir, key = side > 0 ? "L" : "R", f = this.feet[key];
const uEnd = sstep((tr.lead + (tr.i + 1) * tr.T / tr.n - tr.lead) / tr.T), yE = tr.y0 + wrapA(tr.y1 - tr.y0) * uEnd, last = tr.i >= tr.n - 1;
const sx = f.side * this.halfW * this.sc * 1.05, c = Math.cos(yE), s = Math.sin(yE), x = this.pos.x + sx * c, z = this.pos.z - sx * s;
const to = new THREE.Vector3(x, (this.groundAt ? this.groundAt(x, z) : this.pos.y) + this.ankleH * this.sc, z);
f.swing = { from: f.p.clone(), fy: f.yaw, u: 0, T: tr.stepT * .74, to, fix: true, ty: yE + f.side * .1 + (side === tr.dir && !last ? tr.dir * .12 : 0) };
this.lastStep = key; tr.i++; tr.side = f.side;
}
_toCam(camera) { const c = camera.getWorldPosition(_v[8]); return Math.atan2(c.x - this.pos.x, c.z - this.pos.z); }
_body(dt) {
const S = this.s, B = this.bones, t = this.t, L = this.live, k = this.k, sp = this.seedPh;
if (L) { S.brU += dt / S.brP; if (S.brU >= 1) { S.brU -= 1; S.brP = (this.speaking ? 3.2 : 4.2) * (.85 + .3 * this.rand()); } }
const u = S.brU, br = L ? (u < .4 ? sstep(u / .4) : 1 - sstep((u - .4) / .6)) : 0;
if (L) { S.wsHold -= dt; if (S.wsHold <= 0) { const r = this.rand(); S.wsLvl = (S.wsLvl > 0 ? -1 : 1) * (.6 + .4 * this.rand()) * .45;     S.wsHold = this.posture === "upright" ? 7 + 8 * this.rand() : 4 + 8 * this.rand(); } }
S.ws.t = (this.bowing || this.pointing) ? 0 : S.wsLvl * (1 - k) * this.pz.ws;
{ const tr = this._turn; if (tr && tr.n && tr.i < tr.n + 1) { const sw = this.feet.L.swing ? 1 : this.feet.R.swing ? -1 : tr.i < tr.n ? (tr.i % 2 === 0 ? 1 : -1) * tr.dir : 0; S.ws.t = -sw * .4; } }
S.ws.step(dt, this._turn ? 4 : undefined); const ws = S.ws.v;
const swX = L ? .45 * this.pz.sway * wob(t * .9, sp) : 0, swZ = L ? this.pz.sway * wob(t * .7, sp + 5) : 0;
let bw = 0; const bo = this.bowing; if (bo) { bo.t += dt; const a = bo.t, d1 = bo.down, d2 = d1 + bo.hold, d3 = d2 + bo.up; bw = a < d1 ? sstep(a / d1) : a < d2 ? 1 : a < d3 ? 1 - sstep((a - d2) / bo.up) : 0; if (a >= d3) this.bowing = null; }
const bA = bo ? bo.a * bw : 0; this._bowA = bA;
const cpR = clamp(ws / Math.max(.05, .45 * this.pz.ws), -1, 1) * (1 - k) * (1 - bw) * (L ? 1 : 0), cp = cpR * (this.posture === "upright" ? this.uprightW : 1); this._cpc = cp; this._cpr = cpR;
S.talk.t = this.speaking ? 1 : 0; S.talk.step(dt); S.listen.t = this.listening ? 1 : 0; S.listen.step(dt);
const tk = S.talk.v * (L ? 1 : 0), ls = S.listen.v * (L ? 1 : 0);
const g = this._gait || { u: 0, side: 0, ph: 0 }, gs = .5 * g.side * Math.sin(Math.PI * g.u) * k;
const mw = this._mocapPose(dt, k, tk);
S.idleQ ||= new Spr(0, 2.5); S.idleQ.t = L ? (1 - clamp(k * 2, 0, 1)) * (1 - .5 * tk) * (this.pointing ? 0 : 1) * (bo ? 0 : 1) : 0; const iq = S.idleQ.step(dt), iqb = iq * (this.posture === "upright" ? 1.6 : 1); this._iq = iq;
const swHx = iq * wob(t * .5, sp + 11), swHz = iq * wob(t * .37, sp + 13), swN = iq * wob(t * .27, sp + 17), swNy = iq * wob(t * .21, sp + 19);
this._pose = {}; this._poseB = {};
const P = (n, b, a) => { this._poseB[n] = b; this._pose[n] = a; };
this._bodyPhase = (this._bodyPhase || 0) + (g.ph - (this._bodyPhase || 0)) * (1 - Math.exp(-12 * dt));
const phase = this._bodyPhase;
const upright = this.posture === "upright", leanB = ((upright ? .018 : .05) + .07 * clamp((this.speed / Math.max(.5, this.sc) - 1.5) / 1.1, 0, 1)) * k,     leanA = (upright ? .009 : .02) * tk + (upright ? .012 : .025) * ls, bt = this._beat || 0;
P("hips", [.02 * k, -.12 * phase * k, .055 * ws - .035 * gs], [bA * .7, S.turnLead.v * .2 + .04 * cp, .06 * cp]);
P("spine", [leanB * .4 + .004 * swZ, .07 * phase * k, -.05 * ws + .02 * gs], [leanA * .4 + bA * .1 + .008 * br + .015 * bt, S.turnLead.v * .15 - .015 * cp, -.03 * cp - .006 * swHx]);
P("chest", [leanB * .3, .06 * phase * k, -.025 * ws + .012 * gs], [leanA * .3 + bA * .05 - .018 * br - .006 * br * iqb, S.turnLead.v * .12 - .02 * cp, -.028 * cp]);
const cu = this.pz.chestUp, sb = this.pz.shBack;
P("upperChest", [leanB * .2 - cu, .02 * phase * k, -.01 * ws], [leanA * .2 - .012 * br - .014 * br * iqb, 0, -.012 * cp]);
P("leftShoulder", [0, sb, .01 * ws], [0, 0, .006 * br + .012 * br * iqb - .02 * cp]); P("rightShoulder", [0, -sb, .01 * ws], [0, 0, -.006 * br - .012 * br * iqb - .02 * cp]);
const tilt = this._tilt(dt, ls);
P("neck", [-leanB * .3 + cu * .5, 0, .025 * ws], [-.06 * bA + .01 * br + .006 * br * iqb - leanA * .3, .012 * swNy, tilt * .4 + .022 * cp + .008 * swN]);
P("head", [.02 * k - leanB * .3 + cu * .5, 0, .02 * ws], [-.04 * bA - leanA * .3 + S.nod.step(dt), .01 * swNy, tilt * .6 + .012 * cp + .006 * swN]); this._tiltA = tilt + .014 * swN;
S.hipY.t = -.008 * k + .006 * k * Math.sin(Math.PI * g.u) * (1 - mw) - .006 * Math.abs(ws) * (1 - mw) - .004 * br * (1 - k) - .06 * Math.sin(bA) - .006 * Math.abs(cp);     S.hipY.step(dt);
const L0 = this.legLen / this.sc, mp = this._mp;
const mh = this.pz.mH + (this.posture === "upright" ? .2 * k : 0);
this._hipOff = [(.03 * ws + .004 * swX - .02 * gs) * (1 - mw) + mp.x * L0 * .11 * mh * mw + .032 * cp + .0045 * swHx - .013 * g.side * Math.sin(Math.PI * g.u) * k,     S.hipY.v + clamp(mp.y * L0 * .18 * mw, -.012, .012), (.005 * swZ) * (1 - mw) + mp.z * L0 * .3 * mh * mw - .07 * Math.sin(bA) + .003 * swHz];
this._ws = ws; this._br = br; this._tk = tk; this._ls = ls; this._bw = bw;
const hips = B.hips; if (hips) { const h0 = this.rest.hip0; hips.position.set(h0.x + this._hipOff[0] * this.hk, h0.y + this._hipOff[1] * this.hk, h0.z + this._hipOff[2] * this.hk); }
for (const [n, a] of Object.entries(this._pose)) { const b = B[n]; if (!b) continue; const base = this._poseB[n];
b.quaternion.setFromEuler(_e.set(base[0], base[1], base[2]));
const it = (n === "hips" || n === "spine" || n === "chest" || n === "upperChest") ? 1 + ((this._idleTorso ?? 1) - 1) * (1 - this.k) : 1, w = mw * (MOCAP_W[n] || 0) * this._ms(n) * (1 - .6 * bw) * it * (1 - .55 * (this._tw || 0)); if (w > 1e-3 && this._mq[n]) b.quaternion.slerp(this._latQ(n, this._mq[n]), w);
b.quaternion.multiply(_q[5].setFromEuler(_e.set(a[0], a[1], a[2]))); }
}
_ms(n) { const p = this.pz, gait = this.posture === "upright" ? this.k : 0; return n === "hips" || n === "spine" || n === "chest" || n === "upperChest" ? p.mT + .2 * gait : n === "neck" || n === "head" ? p.mN : p.mA + .3 * gait; }
_latQ(n, q) { if (!(n === "hips" || n === "spine" || n === "chest" || n === "upperChest" || n === "neck" || n === "leftShoulder" || n === "rightShoulder")) return q;
const e = _e.setFromQuaternion(q, "YXZ"); e.z *= this.pz.lat;
if (/^(hips|spine|chest|upperChest)$/.test(n)) e.x = clamp(e.x * .45, -.035, .035);
return (this._lq ||= {})[n] = ((this._lq[n]) || new THREE.Quaternion()).setFromEuler(e); }
_mocapPose(dt, k, tk) {
const lib = this.mc; this.mcW.t = lib && this.live ? 1 : 0; const mw = this.mcW.step(dt); if (!lib || mw < 1e-3) return 0;
const C = lib.clips, mi = this.mi, Q = this._mq, T = this._mt;
const durOf = id => C[id]?.sec || 1;
const XF = 2.4;
mi.t += dt * (mi.rate || 1); if (mi.prev) { mi.pt += dt * (mi.prate || 1); mi.x = Math.min(1, mi.x + dt / XF); if (mi.x >= 1) mi.prev = null; }
if (!mi.prev && mi.t > durOf(mi.cur) - XF - .1) { const ids = Object.keys(C).filter(k2 => C[k2].type === "idle"); let pool = ids.filter(k2 => k2 !== mi.cur && k2 !== mi.last && k2.replace(/_m$/, "") !== mi.cur.replace(/_m$/, "")); if (!pool.length) pool = ids.filter(k2 => k2 !== mi.cur); if (!pool.length) pool = ids;
const nx = pool[Math.floor(this.rand() * pool.length)]; mi.last = mi.cur; mi.prev = mi.cur; mi.pt = mi.t; mi.prate = mi.rate || 1; mi.cur = nx; mi.t = this.rand() * Math.max(.1, durOf(nx) - XF - 3); mi.x = 0; mi.rate = .85 + .25 * this.rand(); }
sampleClip(lib, C[mi.cur], mi.t / durOf(mi.cur), Q, this._mp);
{ const kc = IDLE_K[C[mi.cur]?.src] || {}, kp = mi.prev ? IDLE_K[C[mi.prev]?.src] || {} : kc, x = mi.prev ? sstep(mi.x) : 1;
this._idleArm = (kc.arm ?? 1) * x + (kp.arm ?? 1) * (1 - x); this._idleTorso = (kc.torso ?? 1) * x + (kp.torso ?? 1) * (1 - x); }
if (mi.prev) { const x = sstep(mi.x); sampleClip(lib, C[mi.prev], mi.pt / durOf(mi.prev), T, _v[8]); for (const n in Q) Q[n].slerp(T[n], 1 - x); this._mp.lerp(_v[8], 1 - x); }
if (tk > .01 && C.talk_a) { mi.tt = (mi.tt ?? this.rand() * 5) + dt; sampleClip(lib, C.talk_a, mi.tt / C.talk_a.sec, T); for (const n of TALK_BONES) if (T[n]) Q[n].slerp(T[n], .6 * tk); }
if (k > .01 && C.walk_a) { sampleClip(lib, C.walk_a, this._phi, T, _v[8]); for (const n in Q) if (T[n]) Q[n].slerp(T[n], k); this._mp.lerp(_v[8], k); }
return mw;
}
_tilt(dt, ls) {
const S = this.s; if (!this.live) return 0;
S._tl = (S._tl ?? 8) - dt * (1 + 2 * ls);
if (S._tl <= 0) { S._tl = 11 + 14 * this.rand();     S.tilt.t = (this.rand() < .5 ? 1 : -1) * (.05 + .07 * this.rand()) * .6 * this.pz.tilt;     S._tlHold = 1.8 + 2.5 * this.rand(); }
if (S._tlHold != null) { S._tlHold -= dt; if (S._tlHold <= 0) { S.tilt.t = ls > .5 ? .03 : 0; S._tlHold = null; } }
if (ls > .5 && this.rand() < dt * .25) S.nod.d += 2.2;
return S.tilt.step(dt);
}
_ay(v) { const S = .30 + .31 * (1 - Math.exp(-Math.max(0, v - .25) / .55)); return clamp(v / S, 1.86, 3.6); }
_okiba(f, out, tl, lead) {
const W = this._go || {}, yv = this._yv || 0, dir = W.on ? W.h : this.yaw, v0 = W.on ? W.v : 0, v1 = W.on ? ((W.a || 0) > 0 ? Math.min(v0 + W.a * Math.min(tl, .45), Math.max(v0, W.w ?? v0)) : Math.max(0, v0 + (W.a || 0) * Math.min(tl, .45))) : 0; let l = (v0 + v1) / 2 * tl + v1 * lead; if (W.d1 != null) l = Math.min(l, Math.max(0, W.d1)); if (W.on && !W.turn) { const o = this.feet[f === this.feet.L ? 'R' : 'L'], m = .315 + .30 * (1 - Math.exp(-Math.max(0, v1 - .25) / .55)) + .30 * Math.max(0, v1 - 1.3); l = Math.min(l, Math.max(.02, (o.p.x - this.pos.x) * Math.sin(dir) + (o.p.z - this.pos.z) * Math.cos(dir) + m)); }
let ty = yv * (tl + .10); if (W.on && W.goal != null) { const e = wrapA(W.goal - this.yaw); ty = e >= 0 ? clamp(ty, 0, e) : clamp(ty, e, 0); if (Math.abs(e) > .5 && Math.abs(ty) < .35) ty = Math.sign(e) * Math.min(.9, Math.abs(e)); }
const y = this.yaw + ty, h = dir + (W.turn ? ty * .5 : 0), sx = f.side * (this.halfW * this.sc * 1.05 * (1 - .30 * clamp(this.k, 0, 1)) + (W.turn ? .036 * Math.min(1, Math.abs(ty) / .5) : 0)), c = Math.cos(y), s = Math.sin(y), x = this.pos.x + Math.sin(h) * l + sx * c, z = this.pos.z + Math.cos(h) * l - sx * s;
out.set(x, (this.groundAt ? this.groundAt(x, z) : this.pos.y) + this.ankleH * this.sc, z); f.ty = y + f.side * .1; return out;
}
_kurubushi(out, p, yaw, a) {
const fl = this.footLen * this.sc, dy = this.toeDy * this.sc, ah = this.ankleH * this.sc, hd = .22 * fl, cy = Math.cos(yaw), sy = Math.sin(yaw), c = Math.cos(a), s = Math.sin(a), b = a >= 0 ? fl * (1 - c) + dy * s : hd * (c - 1) + ah * s, u = a >= 0 ? fl * s + dy * (c - 1) : ah * (c - 1) - hd * s;
return out.set(p.x + sy * b, p.y + u, p.z + cy * b);
}
_legs(dt) {
const F = this.feet, k = this.k, sc = this.sc, V = this.speed, W = this._go || {}, turn = !!(W.on && W.turn), moving = V > .15 || turn, KEY = ['L', 'R'], home = _v[0];
const vr = V / Math.max(.5, sc), Tst = 1 / (turn && V < .5 ? 2.0 : this._ay(vr)), swingT = moving ? .8 * Tst : .5, ds = moving ? .2 * Tst : .07, lead = moving ? .47 * Tst : 0;
const sw0 = F.L.swing || F.R.swing, tr = this._turn; this._ds = (this._ds || 0) - dt;
if (tr) { if (!sw0 && tr.i < tr.n && tr.t >= tr.lead * .7 + tr.i * tr.T / tr.n) this._turnStep(tr); }
else if (!sw0 && this._ds <= 0) {
let best = null, bestE = 0; const eo = {};
for (const key of KEY) { const f = F[key]; if (moving) this._okiba(f, home, swingT, lead); else { this._home(f, home, 0); f.ty = this.yaw + f.side * .1; } const e = Math.hypot(home.x - f.p.x, home.z - f.p.z), ye = Math.abs(wrapA(f.ty - f.yaw)); eo[key] = e + ye * .25; const q = eo[key] + (key === this.lastStep ? -.04 : 0) + (turn && this.k < .3 && f.side === Math.sign(this._yv || 0) ? .08 : 0); if (q > bestE) { bestE = q; best = key; } }
if (moving && best === this.lastStep && !(this.k < .12)) { const o = best === 'L' ? 'R' : 'L'; if (eo[o] > .035 * sc) { best = o; bestE = Math.max(bestE, eo[o] + .2); } }
if (best && bestE > (moving ? .09 : .16)) { const f = F[best]; f.swing = { from: f.p.clone(), fy: f.yaw, u: 0, T: swingT, a: moving && f.a ? { p: f.a.clone(), v: f.av.clone(), t: f.pt || 0, w: f.pw || 0 } : null }; if (f.swing.a) { const m = f.swing.a.v.length(); if (m > 2.2) f.swing.a.v.multiplyScalar(2.2 / m); } this.lastStep = best; }
else if (!moving && this.live && !this._turn) { const cp = this._cpr || 0, sd = cp > .5 ? 1 : cp < -.5 ? -1 : 0;
if (sd && sd !== this._cpSet) { this._cpSet = sd; const f = sd > 0 ? F.R : F.L, wt = sd > 0 ? F.L : F.R, fw = _v[1].set(Math.sin(this.yaw), 0, Math.cos(this.yaw));
const wf = ((wt.p.x - this.pos.x) * fw.x + (wt.p.z - this.pos.z) * fw.z) / sc; this._cpFz = wf > .025 ? -.005 - .015 * this.rand() : .03 + .04 * this.rand();
if (this.rand() < .75) { this._home(f, home, 0); if (Math.hypot(home.x - f.p.x, home.z - f.p.z) > .015 * sc) { f.swing = { from: f.p.clone(), fy: f.yaw, u: 0, T: .5, to: home.clone(), fix: true, ty: this.yaw + f.side * (.12 + .1 * this.rand()) }; this.lastStep = sd > 0 ? 'R' : 'L'; } } } }
}
const tg = this._tg ||= { L: new THREE.Vector3(), R: new THREE.Vector3() }, pit = this._pit ||= {}, tb = this._tb ||= { L: 0, R: 0 };
let gait = { u: 0, side: 0, ph: 0 };
for (const key of KEY) {
const f = F[key], sw = f.swing; if (!sw) continue; const st = F[key === 'L' ? 'R' : 'L'];
if (!sw.fix && moving) sw.T += (swingT - sw.T) * Math.min(1, 6 * dt);
{ const bh = Math.hypot(st.p.x - this.pos.x, st.p.z - this.pos.z) / sc, h = moving && !sw.fix ? clamp((bh - Math.max(.34, .80 * V * Tst)) / .12, 0, .8) : 0; sw.hu = (sw.hu || 0) + (h - (sw.hu || 0)) * (1 - Math.exp(-14 * dt)); sw.u += dt / sw.T * (1 + sw.hu); }
const u = clamp(sw.u, 0, 1);
if (!sw.fix && (u < .78 || !sw.to)) { if (moving) this._okiba(f, home, (1 - u) * sw.T / (1 + sw.hu), lead); else { this._home(f, home, 0); f.ty = this.yaw + f.side * .1; } if (!sw.to) sw.to = home.clone(); else sw.to.lerp(home, 1 - Math.exp(-(u < .1 ? 60 : 16) * dt)); sw.ty = sw.yy == null ? (sw.yy = f.ty) : (sw.yy += wrapA(f.ty - sw.yy) * (1 - Math.exp(-16 * dt))); }
const to = sw.to;
if (sw.a) {
const a = sw.a, T = sw.T, u2 = u * u, u3 = u2 * u, h0 = 2 * u3 - 3 * u2 + 1, h1 = u3 - 2 * u2 + u, h2 = 3 * u2 - 2 * u3, q = clamp(V / 1.05, 0, 1), th = -.21 * q, yw = sw.fy + wrapA(sw.ty - sw.fy) * sstep(u / .92), A1 = this._kurubushi(_v[1], to, sw.ty, th);
const g = tg[key], lb = sc * (.012 + .030 * (1 - clamp(a.t / .7, 0, 1))) * Math.sin(Math.PI * Math.pow(u, .85)) ** 2;
const h3 = (u3 - u2) * T * .30 * q, hh = W.on ? W.h : this.yaw; g.set(a.p.x * h0 + a.v.x * T * h1 + A1.x * h2 + Math.sin(hh) * h3, a.p.y * h0 + clamp(a.v.y, 0, .55) * T * h1 + A1.y * h2 + lb, a.p.z * h0 + a.v.z * T * h1 + A1.z * h2 + Math.cos(hh) * h3);
const um = .60, m0 = clamp(a.w, 0, 7) * T * um, m1 = -(.55 * a.t + .16 * q) * 1.25; let p;
if (u < um) { const x = u / um, x2 = x * x, x3 = x2 * x; p = a.t * (2 * x3 - 3 * x2 + 1) + m0 * (x3 - 2 * x2 + x) + .02 * (3 * x2 - 2 * x3) + m1 * um * (x3 - x2); } else { const x = (u - um) / (1 - um), x2 = x * x, x3 = x2 * x; p = .02 * (2 * x3 - 3 * x2 + 1) + m1 * (1 - um) * (x3 - 2 * x2 + x) + th * (3 * x2 - 2 * x3); }
f.p.x = sw.from.x + (to.x - sw.from.x) * h2; f.p.z = sw.from.z + (to.z - sw.from.z) * h2; f.p.y = sw.from.y + (to.y - sw.from.y) * h2; f.yaw = yw; f.pitch = p; f.heel = 0;
} else {
const e = sstep(u / .92); f.p.x = sw.from.x + (to.x - sw.from.x) * e; f.p.z = sw.from.z + (to.z - sw.from.z) * e; f.p.y = sw.from.y + (to.y - sw.from.y) * e + (sw.fix ? .022 : .03) * sc * Math.sin(Math.PI * u) ** 1.4; f.yaw = sw.fy + wrapA(sw.ty - sw.fy) * e; f.pitch = .12 * Math.sin(Math.PI * u);
}
gait = { u, side: f.side, ph: f.side * (2 * u - 1) };
if (sw.u >= 1) { f.swing = null; f.p.copy(to); f.yaw = sw.ty; f.roll = sw.a ? f.pitch : 0; f.rollT = 0; f.pitch = 0; f.heel = 0; this._ds = moving ? ds * (sw.hu > .25 ? .4 : 1) : .15; }
}
this._gait = gait;
if (W.on) for (const key of KEY) { const f = F[key]; if (f.swing) continue; const r = wrapA(this.yaw + f.side * .1 - f.yaw), x = Math.abs(r) - .50; if (x > 0) { const fl = this.footLen * sc, a = Math.sign(r) * x * (1 - Math.exp(-16 * dt)), bx = f.p.x + Math.sin(f.yaw) * fl, bz = f.p.z + Math.cos(f.yaw) * fl; f.yaw += a; f.p.x = bx - Math.sin(f.yaw) * fl; f.p.z = bz - Math.cos(f.yaw) * fl; } }
this._phi = k > .04 && this._fai != null ? ((this._fai / (2 * Math.PI) + .1) % 1 + 1) % 1 : this._phi;
const hx = W.on ? W.h : this.yaw, fw = _v[1].set(Math.sin(hx), 0, Math.cos(hx)), S = V * Tst;
for (const key of KEY) {
const f = F[key], g = tg[key];
if (f.swing?.a) { pit[key] = f.pitch; tb[key] += (Math.max(0, f.pitch) * .45 - tb[key]) * (1 - Math.exp(-16 * dt)); }
else {
const bh = -((f.p.x - this.pos.x) * fw.x + (f.p.z - this.pos.z) * fw.z); let heel = 0;
if (!f.swing && moving) { const x = clamp((bh - .05 * sc) / Math.max(.33 * sc, .70 * S - .05 * sc), 0, 1.06); heel = .86 * Math.pow(clamp(V / 1.05, 0, 1), .8) * x * x; }
else if (!f.swing) { const fr = Math.max(0, -(this._cpc || 0) * f.side); if (fr > .01) heel = fr * (.05 + .12 * clamp(bh / (.05 * sc), 0, 1)); }
f.heel += (heel - f.heel) * (1 - Math.exp(-(moving ? 40 : 9) * dt));
if (!f.swing && f.roll) { f.rollT += dt; f.rollV = f.roll * (1 - sstep(f.rollT / .13)); if (f.rollT >= .13) { f.roll = 0; f.rollV = 0; } } else if (!f.swing) f.rollV = 0;
const a = (f.swing ? f.pitch : f.rollV || 0) + f.heel; this._kurubushi(g, f.p, f.yaw, a); pit[key] = a; tb[key] = .72 * Math.tanh(Math.max(0, a) / .72);
}
}
{ const B = this.bones, hips = B.hips; let drop = 0;
for (const key of KEY) { const s = key === 'L' ? 'left' : 'right', up = B[s + 'UpperLeg'], lo = B[s + 'LowerLeg'], ft = B[s + 'Foot'], A = up.getWorldPosition(_v[3]), T = tg[key], Lm = (lo.position.length() + ft.position.length()) * this.vs * .985, h2 = (A.x - T.x) ** 2 + (A.z - T.z) ** 2, vy = A.y - T.y, need = h2 < Lm * Lm ? Math.sqrt(Lm * Lm - h2) : 0; if (vy > need) drop = Math.max(drop, vy - need); }
{ const d0 = this._drop || 0, fast = clamp((vr - 1.1) / 1.1, 0, 1), target = Math.min(drop, (.045 + .045 * fast) * sc); this._drop = d0 + clamp(target - d0, -(.10 + .25 * fast) * sc * dt, (.12 + .35 * fast) * sc * dt); }
const o = this._dS ||= [0, 0, 0], x = o[0] - this._drop, c = o[1] + 14 * x, e = Math.exp(-14 * dt); o[0] = this._drop + (x + c * dt) * e; o[1] = (o[1] - c * 14 * dt) * e; o[2] += (S / sc - o[2]) * (1 - Math.exp(-6 * dt));
const kk = sstep(k), L = .812, r = Math.max(0, .5 * o[2] - .035), lo = L - Math.sqrt(L * L - r * r) + .006, hi = .012 * Math.min(1.3, o[2] / .55); this._need = drop; this._hdrop = o[0] * (1 - kk) + kk * sc * ((lo + hi) / 2 + (lo - hi) / 2 * Math.cos(2 * (this._fai || 0) + .75)); this._vr = vr; this._def = Math.max(0, drop - Math.max(this._drop, this._hdrop) - .04 * sc);
if (Math.abs(this._hdrop) > 1e-5) hips.position.y -= this._hdrop / this.vs; }
for (const key of KEY) { const f = F[key]; if (f.swing || f.roll) continue; const s = key === 'L' ? 'left' : 'right', up = this.bones[s + 'UpperLeg'], lo = this.bones[s + 'LowerLeg'], ft = this.bones[s + 'Foot'], A = up.getWorldPosition(_v[3]), T = tg[key], Lm = (lo.position.length() + ft.position.length()) * this.vs * .998; let dd = A.distanceTo(T); if (dd <= Lm) continue; let h = Math.max(0, f.heel);
for (let i = 0; i < 18 && dd > Lm && h < .95; i++) { const P = this._kurubushi(_v[4], f.p, f.yaw, h + .05), d1 = A.distanceTo(P); if (d1 >= dd) break; const t = d1 < Lm ? (dd - Lm) / (dd - d1) : 1; T.lerp(P, t); h += .05 * t; dd += (d1 - dd) * t; if (t < 1) break; } f.heel = h; pit[key] = h; tb[key] = .72 * Math.tanh(h / .72); }
for (const key of KEY) { const f = F[key], g = tg[key], a = f.a ||= g.clone(), v = f.av ||= new THREE.Vector3(), q = 1 - Math.exp(-50 * dt), i = 1 / Math.max(dt, 1e-3); if (Math.hypot(g.x - a.x, g.z - a.z) > .5) v.set(0, 0, 0); else { v.x += ((g.x - a.x) * i - v.x) * q; v.y += ((g.y - a.y) * i - v.y) * q; v.z += ((g.z - a.z) * i - v.z) * q; } a.copy(g); f.pw = (f.pw || 0) + ((pit[key] - (f.pt || 0)) * i - (f.pw || 0)) * q; f.pt = pit[key]; }
for (const key of KEY) this._ik(key === 'L' ? 'left' : 'right', tg[key], F[key].yaw, pit[key]);
}
_ik(s, T, footYaw, footPitch) {
const up = this.bones[s + "UpperLeg"], lo = this.bones[s + "LowerLeg"], ft = this.bones[s + "Foot"]; if (!up || !lo || !ft) return;
up.parent.updateWorldMatrix(true, false);
const A = up.getWorldPosition(_v[3]), sc = this.sc, l1 = lo.position.length() * this.vs, l2 = ft.position.length() * this.vs;
const AT = _v[4].subVectors(T, A); let d = AT.length(); const dir = AT.divideScalar(d || 1);
d = clamp(d, Math.abs(l1 - l2) + 1e-4, (l1 + l2) * .9995);
const ca = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), sa = Math.sqrt(1 - ca * ca);
const pole = _v[5].set(Math.sin(footYaw) + Math.sin(this.yaw), 0, Math.cos(footYaw) + Math.cos(this.yaw)).normalize();
pole.addScaledVector(dir, -pole.dot(dir)).normalize();
const K = _v[6].copy(A).addScaledVector(dir, l1 * ca).addScaledVector(pole, l1 * sa);
const Tc = _v[7].copy(A).addScaledVector(dir, d);
const pq = up.parent.getWorldQuaternion(_q[0]), pqi = _q[1].copy(pq).invert();
const w1 = _v[8].subVectors(K, A).normalize().applyQuaternion(pqi);
const q1 = _q[2].setFromUnitVectors(_v[9].copy(lo.position).normalize(), w1);
const fwdL = _v[3].set(0, 0, 1).applyQuaternion(q1), pl = _v[4].copy(pole).applyQuaternion(pqi);
fwdL.addScaledVector(w1, -fwdL.dot(w1)); pl.addScaledVector(w1, -pl.dot(w1));
if (fwdL.lengthSq() > 1e-6 && pl.lengthSq() > 1e-6) { fwdL.normalize(); pl.normalize(); const ang = Math.atan2(_v[5].crossVectors(fwdL, pl).dot(w1), fwdL.dot(pl)); q1.premultiply(_q[3].setFromAxisAngle(w1, ang)); }
up.quaternion.copy(q1); up.updateWorldMatrix(false, false);
const uq = up.getWorldQuaternion(_q[0]), uqi = _q[1].copy(uq).invert();
const w2 = _v[8].subVectors(Tc, K).normalize().applyQuaternion(uqi);
lo.quaternion.setFromUnitVectors(_v[9].copy(ft.position).normalize(), w2); lo.updateWorldMatrix(false, false);
const lq = lo.getWorldQuaternion(_q[0]).invert();
const fq = _q[4].setFromEuler(_e.set(footPitch, footYaw, 0, "YXZ"));
ft.quaternion.copy(lq.multiply(fq));
if (this.bones[s + "Toes"]) this.bones[s + "Toes"].quaternion.setFromEuler(_e.set(-(this._tb?.[s === "left" ? "L" : "R"] || 0), 0, 0));
}
_arms(dt) {
const S = this.s, B = this.bones, k = this.k, t = this.t, L = this.live, ws = this._ws, br = this._br;
const fw = _v[0].set(Math.sin(this.yaw), 0, Math.cos(this.yaw)), F = this.feet;
const fl = ((F.L.p.x - this.pos.x) * fw.x + (F.L.p.z - this.pos.z) * fw.z) / (.17 * this.sc), fr = ((F.R.p.x - this.pos.x) * fw.x + (F.R.p.z - this.pos.z) * fw.z) / (.17 * this.sc);
const sa = (.58 + .3 * clamp((this.speed / Math.max(.5, this.sc) - .5) / .8, 0, 1) + .16 * clamp((this.speed / Math.max(.5, this.sc) - 1.6) / 1, 0, 1)) * k;
{ const df = (fr - fl) * .5; S.armL.t = -clamp(df / 1.15, -1, 1) * sa; S.armR.t = clamp(df / 1.15, -1, 1) * sa; }
S.armLz.t = -.6 * S.turnLead.v * (1 - k) * .1 + .04 * ws + .1 * k; S.armRz.t = -.6 * S.turnLead.v * (1 - k) * .1 + .04 * ws + .1 * k;
for (const n of ["armL", "armR"]) S[n].step(dt, 7);
for (const n of ["armLz", "armRz"]) S[n].step(dt);
const sp = this.speaking; let beat = 0;
if (sp) { const c = sp.clock(), b = sp.tl.b || [], Pp = sp.tl.p || [], Mm = sp.tl.m || [];
if (!sp.amp) sp.amp = b.map(() => this.rand() < .38 ? 0 : .45 + .55 * this.rand());
while (sp.pi < Pp.length && Pp[sp.pi] <= c + .3) { const r = this.rand(); sp.plan = sp.pi === 0 && r < .5 ? 1 : r < .3 ? 0 : r < .62 ? 1 : r < .84 ? 2 : 3; sp.var = this.rand(); sp.var2 = this.rand();   sp.pi++; }
const mo = Mm[sp.i]; if (mo && mo[2] === "pau" && mo[1] > .26 && c > mo[0] + .05) sp.plan = 0;
while (sp.bi < b.length && b[sp.bi] < c - .35) sp.bi++;
for (let i = Math.max(0, sp.bi - 1); i < Math.min(b.length, sp.bi + 2); i++) { const x = c - (b[i] - .06); if (x > -.18 && x < .45) beat = Math.max(beat, sp.amp[i] * (x < 0 ? sstep(1 + x / .18) : 1 - sstep(x / .45))); }
while (sp.nb < b.length && b[sp.nb] - .06 <= c) { const a = sp.amp[sp.nb]; if (L && a > 0 && this.rand() < .4) S.nod.d += .6 + 1.1 * a * this.rand(); if (L && a > .8 && this.rand() < .3) this.face.flash = .32; sp.nb++; }
let xbNear = false; for (const x0 of sp.xb || []) { const x = c - x0; if (x > -.18 && x < .45) beat = Math.max(beat, x < 0 ? sstep(1 + x / .18) : 1 - sstep(x / .45)); if (x > -.6 && x < .7) xbNear = true; }
sp.xbNear = xbNear;
if (c > (sp.dur || 0) + .35) this.speaking = null; }
const pl = sp && L ? (sp.gq?.length ? (sp.xbNear ? 1 : 0) : sp.xbNear && !(sp.plan >= 1) ? 1 : sp.plan ?? 1) : 0, gon = (1 - .95 * clamp(k * 1.4, 0, 1)) * (1 - this._bw) * this.pz.gest;
S.gest.t = (pl === 1 || pl === 2 ? 1 : pl === 3 ? .3 : 0) * gon; S.gest.step(dt, 4.2);
S.gestL = S.gestL || new Spr(0, 4.2); S.gestL.t = (pl === 2 || pl === 3 ? 1 : pl === 1 ? .3 : 0) * gon; S.gestL.step(dt);
S.gVar = (S.gVar ?? .5) + ((sp?.var ?? .5) - (S.gVar ?? .5)) * (1 - Math.exp(-3 * dt)); S.gVar2 = (S.gVar2 ?? .5) + ((sp?.var2 ?? .5) - (S.gVar2 ?? .5)) * (1 - Math.exp(-3 * dt));
const g = S.gest.v, g2 = S.gestL.v, bt = beat; this._beat = beat;
let pw = 0, pwL = 0, pwH = 0, aimY = 0, aimP = 0, side = 1; const po = this.pointing;
if (po) { po.t += dt; const a = po.t, T = po.sec, on = x => sstep((x - .5) / .45),     off = x => 1 - sstep((x - T + .9) / .85);
pw = on(a) * off(a - .12); pwL = on(a - .1) * off(a - .05); pwH = on(a - .2) * off(a); if (a > T + .35) this.pointing = null;
const toT = Math.atan2(po.p.x - this.pos.x, po.p.z - this.pos.z); aimY = wrapA(toT - this.yaw); side = aimY >= 0 ? 1 : -1;
const dist = Math.hypot(po.p.x - this.pos.x, po.p.z - this.pos.z); aimP = Math.atan2(po.p.y - 1.3 * this.sc, dist); po.side = side; }
const wk = 1 - .85 * clamp(k * 1.4, 0, 1); S.point.t = pw * wk; S.point.step(dt); S.pointL ||= new Spr(0, 4.5); S.pointH ||= new Spr(0, 5); S.pointL.t = pwL * wk; S.pointL.step(dt); S.pointH.t = pwH * wk; S.pointH.step(dt);
const pe = S.point.v, peL = S.pointL.v, peH = S.pointH.v;
const bA = this._bowA || 0, bw = this._bw;
const rest = (sd, swing, swingZ) => { const sg = sd === "left" ? 1 : -1;
return { ua: [-.06 + ((.8 + .12 * k) + (.2 + .08 * k) * sstep(clamp(swing / .30 + .5, 0, 1))) * swing - bA * .3, sg * (.06 - .62 * bw), sg * (-1.3 + .02 * br + swingZ * sg) - sg * .02 * bw], la: [0, sg * -(.3 - .08 * k + .5 * (-swing / .6 + Math.sqrt(swing * swing / .36 + .07)) / 2 * k + .38 * bw), 0], h: [.04 - .35 * bw, sg * (.05 + .25 * bw), sg * .1] }; };
const sides = { left: rest("left", S.armL.v, S.armLz.v), right: rest("right", S.armR.v, S.armRz.v) };
const rests = { left: rest("left", S.armL.v, S.armLz.v), right: rest("right", S.armR.v, S.armRz.v) };
if (k > .02) for (const [sd, sw] of [["left", S.armL.v], ["right", S.armR.v]]) { const shB = B[sd + "Shoulder"], sg = sd === "left" ? 1 : -1; if (shB) shB.quaternion.multiply(_q[0].setFromEuler(_e.set(0, sg * .12 * sw * k, 0))); }
const gestPose = (sd, w, b) => { const sg = sd === "left" ? 1 : -1, o = sides[sd];
const v = S.gVar, bb = b * w;
o.ua = [o.ua[0] + (-.03 - .05 * v) * w, o.ua[1] - sg * (.32 + .12 * v) * w, o.ua[2] + sg * .06 * w];
o.la = [o.la[0], o.la[1] + sg * -(.52 + .3 * v - .2 * bb) * w, o.la[2]];
const v2 = S.gVar2; o.h = [o.h[0] - (.3 + .4 * v2) * w, o.h[1] + sg * (-.3 + .35 * v2) * w, o.h[2] + sg * (-.12 + .18 * b) * w]; };
gestPose("right", g, bt); gestPose("left", g2, bt * .7);
if (pe > 1e-3) { const sd = side > 0 ? "left" : "right", sg = side > 0 ? 1 : -1, o = sides[sd];
const yawL = clamp(aimY * sg, -.4, 1.5);
const tgtUA = [-(Math.PI / 2 - .25) * Math.cos(yawL) * .76 - aimP * .6, sg * (Math.PI / 2 - .25) * Math.sin(Math.max(0, yawL)) * .5, sg * (-1.24 + 1.0 + .6 * Math.max(0, yawL))];
const laT = [0, sg * -(.58 + .9 * Math.max(0, pe - peL)), 0], wL = Math.max(peL, pe * .6), wH = Math.max(peH, pe * .5);
o.ua = o.ua.map((v, i) => v + (tgtUA[i] - v) * pe); o.la = o.la.map((v, i) => v + (laT[i] - v) * wL); o.h = o.h.map((v, i) => v + ([0, 0, sg * .12][i] - v) * wH);
{ const shB = B[sd + "Shoulder"]; if (shB) shB.quaternion.multiply(_q[0].setFromEuler(_e.set(0, -sg * .07 * pe, sg * .09 * pe))); }
this._pointWL = wL; this._pointWH = wH;
this._pointSide = sd; this._pointW = pe; } else this._pointW = this._pointWL = this._pointWH = 0;
const mw = this.mcW.v * (this.mc ? 1 : 0) * (1 - bw) * (1 - .5 * (this._tw || 0)), qr = _q[3], qf = _q[4];
for (const sd of ["left", "right"]) { const o = sides[sd], r0 = rests[sd], pw2 = this._pointSide === sd ? this._pointW : 0, pw2L = this._pointSide === sd ? this._pointWL : 0, pw2H = this._pointSide === sd ? this._pointWH : 0;
for (const [bn, key] of [["UpperArm", "ua"], ["LowerArm", "la"], ["Hand", "h"]]) { const b = B[sd + bn]; if (!b) continue;
qf.setFromEuler(_e.set(...o[key])); const w = mw * (MOCAP_W[sd + bn] || 0) * this.pz.mA * (1 + ((this._idleArm ?? 1) - 1) * (1 - this.k) * (1 - this._tk)) * (1 - .7 * this.k), mq = this._mq[sd + bn];
if (w < 1e-3 || !mq) { b.quaternion.copy(qf); continue; }
qr.setFromEuler(_e.set(...r0[key])); const dq = _q[0].copy(qr).invert().multiply(qf);
b.quaternion.copy(qr).slerp(mq, w).multiply(dq); if (pw2 > 1e-3) b.quaternion.slerp(qf, key === "ua" ? pw2 : key === "la" ? pw2L : pw2H); }
{ const lw = (1 - pw2) * (1 - (sd === "right" ? g : g2)) * (1 - this._bw); if (lw > .01) this._armLife(sd, dt, lw); }
const ua = B[sd + "UpperArm"], hd = B[sd + "Hand"], sg = sd === "left" ? 1 : -1, free = (1 - pw2) * (1 - (sd === "right" ? g : g2)) * (1 - this._bw) * (1 - clamp(this.k * 1.2, 0, 1));
if (ua && hd && free > .01) { const h = this.root.worldToLocal(hd.getWorldPosition(_v[1])), ex = sg * h.x - .15, ez = h.z - .12, Lr = .42;
if (ex > 0) ua.quaternion.premultiply(_q[0].setFromAxisAngle(_v[2].set(0, 0, 1), -sg * Math.atan(ex / Lr) * 1.1 * free));
if (ez > 0) ua.quaternion.premultiply(_q[0].setFromAxisAngle(_v[2].set(1, 0, 0), Math.atan(ez / Lr) * free)); }
if (ua && hd && pw2 < .99) { const h = this.root.worldToLocal(hd.getWorldPosition(_v[1])), ix = .03 + .07 * (this._tk || 0) - sg * h.x;
if (ix > 0 && h.z > .02) ua.quaternion.premultiply(_q[0].setFromAxisAngle(_v[2].set(0, 0, 1), sg * Math.atan(ix / .42) * 1.4 * (1 - pw2))); } }
const GS = this._gestures(dt, sp && L ? sp : null, bt, gon * (1 - pe));
{ const S2 = this.s; S2.clasp ||= new Spr(0, 1.5); S2.claspHold = (S2.claspHold ?? 5 + 6 * this.rand()) - dt;
const free = L && k < .05 && !sp && !this.pointing && !this.bowing && !this.listening && !GS.on && !this._turn && !this.goal;
S2.claspHold0 = (S2.claspHold0 ?? 3 + 3 * this.rand());
if (S2.claspHold <= 0 || (S2.claspFirst !== true && (S2.claspHold0 -= dt) <= 0 && free)) { S2.claspOn = free && (!S2.claspOn || this.rand() < .35); if (S2.claspFirst !== true && free) { S2.claspOn = true; S2.claspFirst = true; } S2.claspTop = "left"; S2.claspHold = this.posture === "upright" ? (S2.claspOn ? 6 + 4 * this.rand() : 4 + 4 * this.rand()) : (S2.claspOn ? 9 + 8 * this.rand() : 5 + 5 * this.rand());     S2.cvT = 4 + 3 * this.rand(); S2.cv = [0, 0, 0]; }
if (S2.claspOn && (S2.cvT = (S2.cvT ?? 5) - dt) <= 0) { S2.cvT = 3 + 3 * this.rand();  S2.cvt = [(this.rand() - .5) * .05, (this.rand() - .5) * .06 + .012 * (this.rand() < .5 ? 1 : -1), (this.rand() - .5) * .04];     }
S2.cv ||= [0, 0, 0]; if (S2.cvt) for (let i = 0; i < 3; i++) S2.cv[i] += (S2.cvt[i] - S2.cv[i]) * (1 - Math.exp(-1.8 * dt));
S2.clasp.t = S2.claspOn && free ? 1 : 0; S2.clasp.step(dt, S2.clasp.t < S2.clasp.v ? 1.05 : 1.5);     const cw = S2.clasp.v;
if (cw > .0002 && this.armRest.left && this.armRest.right) { const cv = this._cv ||= { p: new THREE.Vector3(), f: new THREE.Vector3(), n: new THREE.Vector3() };
for (const sd of ["left", "right"]) { const sg = sd === "left" ? 1 : -1, R = this.armRest[sd], top = sd === S2.claspTop;
const o2 = S2.cv; cv.p.set(sg * .026 + .010 + o2[0], R.sh.y - .354 + o2[1] + .005 * br + .003 * wob(t * .45, this.seedPh + 23), R.sh.z + .192 + o2[2] + (top ? .022 : -.002) - (S2.cr ? S2.cr[sd] : 0) + .003 * br + .002 * wob(t * .33, this.seedPh + 29));     cv.f.set(-sg * .27, -.95, .13); cv.n.set(-sg * .30, .02, -1);
this._armIK(sd, cv.p, cv.f, cv.n, cw * .9); } } }
if (this.q.tier !== "high" && (this.q.n & 1) && !GS.on) return;
const cu = .26 + .06 * k + (L ? .03 * wob(t * .4, this.seedPh + 2) : 0);
for (const [b, sd, f, j] of this.fingers) { const sg = sd === "left" ? 1 : -1, gw = GS[sd].w, gsh = GS[sd].shape;
if (f === "Thumb") { const tk = gw * (gsh === "pinch" ? .35 : gsh === "point" ? .2 : 0) + (sd === this._pointSide ? .3 * (this._pointWH || 0) : 0); b.quaternion.setFromEuler(_e.set(0, sg * ((j === "Metacarpal" ? .25 : j === "Proximal" ? .2 : .12) + tk), sg * -((j === "Distal" ? .18 : .06) + tk * .8))); continue; }
const m = { Index: .78, Middle: 1, Ring: 1.08, Little: 1.2 }[f] * (j === "Proximal" ? 1 : j === "Intermediate" ? 1.15 : .8);
const fo = (this._fo ||= {})[sd + f] ??= (this.rand() - .5) * .16 + (f === "Index" ? -.04 : 0), fw = L ? .035 * wob(t * .23, this.seedPh + f.length * 1.7 + (sd === "left" ? 0 : 9)) : 0;
let c = Math.max(.02, cu * m + (fo + fw) * (j === "Distal" ? .6 : 1)); if (sd === (this._pointSide || "") && this._pointWH > 0) { const pH = this._pointWH; c = f === "Index" ? c * (1 - pH) + (j === "Proximal" ? .02 : .08) * pH : c + (f === "Little" ? .65 : .55) * pH; }
if (sd === "right" && g > 0) c *= 1 - .35 * g; if (sd === "left" && g2 > 0) c *= 1 - .35 * g2;
if (gw > 1e-3) { const want = (FING[gsh] || FING.open)[f] * (j === "Proximal" ? 1 : j === "Intermediate" ? 1.1 : .8); c += (want - c) * gw; }
b.quaternion.setFromEuler(_e.set(0, 0, -sg * c)); }
}
_armLife(sd, dt, w) {
const B = this.bones, ua = B[sd + "UpperArm"], la = B[sd + "LowerArm"], hd = B[sd + "Hand"]; if (!ua || !la || !ua.parent) return;
const sg = sd === "left" ? 1 : -1, up = this.posture === "upright" ? .6 : 1, L = this.live;
this._elSide ||= this.rand() < .5 ? "left" : "right";
const A = (this._al ||= {})[sd] ||= { p: null, v: new THREE.Vector3(), x: 0, vx: 0, z: 0, vz: 0, ph: this.rand() * 60, el: sd === this._elSide ? .1 : .02 };
const rq = this.root.getWorldQuaternion(_q[2]), wp = ua.getWorldPosition(_v[1]);
if (L && A.p && dt > 0 && wp.distanceTo(A.p) < .3) {
const v = _v[2].subVectors(wp, A.p).multiplyScalar(1 / dt), acc = _v[3].subVectors(v, A.v).multiplyScalar(1 / dt); A.v.copy(v);
acc.y = 0; acc.applyQuaternion(_q[3].copy(rq).invert()); const am = acc.length(); if (am > 6) acc.multiplyScalar(6 / am);
const w0 = 5.4, z0 = .28, Lr = .4 * this.sc, n = dt > 1 / 50 ? 2 : 1, h = dt / n;
for (let i = 0; i < n; i++) { A.vx += (-w0 * w0 * A.x - 2 * z0 * w0 * A.vx - .5 * acc.z / Lr) * h;     A.x = clamp(A.x + A.vx * h, -.18, .18);
A.vz += (-w0 * w0 * A.z - 2 * z0 * w0 * A.vz - acc.x / Lr) * h; A.z = clamp(A.z + A.vz * h, -.15, .15); }
} else { A.v.set(0, 0, 0); if (!L) { A.x = A.z = A.vx = A.vz = 0; } }
(A.p ||= new THREE.Vector3()).copy(wp);
const t = this.t, ph = A.ph, br = this._br || 0, still = (1 - this.k) * up * (L ? 1 : 0);
A.ps ||= { el: new Spr(A.el, 1.4), fw: new Spr(0, 1.4), hold: 1 + 5 * this.rand() };
if (L) { A.ps.hold -= dt; if (A.ps.hold <= 0) { const r = this.rand(); A.ps.hold = 6 + 8 * this.rand();
[A.ps.el.t, A.ps.fw.t] = r < .45 ? [A.el + .25 + .15 * this.rand(), .07 + .05 * this.rand()] : r < .8 ? [A.el + .05 * this.rand(), .01] : [A.el + .12, -.05]; } }
A.ps.el.step(dt); A.ps.fw.step(dt);
const pk = 1 - .8 * this.k;
const fwd = A.x * pk + (A.ps.fw.v + .02 * wob(t * .33, ph) + .006 * br) * still, lat = A.z * pk + sg * (.014 * br + .012 * wob(t * .27, ph + 3) + .006 - .25 * Math.max(0, A.ps.fw.v)) * still;
const pq = ua.parent.getWorldQuaternion(_q[4]), cu = _v[4].set(0, 1, 0).applyQuaternion(pq), upW = _v[5].set(0, 1, 0).applyQuaternion(rq);
const qg = _q[5].setFromUnitVectors(cu, upW); _q[1].identity().slerp(qg, .5 * w * (L ? 1 : 0));
const qp = _q[0].setFromEuler(_e.set(-fwd * w, 0, lat * w)); qp.premultiply(rq).multiply(_q[3].copy(rq).invert());
qp.multiply(_q[1]);
ua.quaternion.premultiply(_q[3].copy(pq).invert().multiply(qp).multiply(pq));
const el = (A.ps.el.v + .045 + .045 * wob(t * .21, ph + 7) + .02 * br) * still * w + Math.max(0, -A.x) * .25 * w * pk;
if (el > 1e-4) la.quaternion.multiply(_q[0].setFromEuler(_e.set(0, sg * -el, 0)));
if (hd && still > 0) hd.quaternion.multiply(_q[0].setFromEuler(_e.set(.07 * wob(t * .25, ph + 11) * still * w, sg * .05 * wob(t * .17, ph + 17) * still * w, sg * .06 * wob(t * .19, ph + 13) * still * w)));
}
_gParts(g) {
if (g._parts) return g._parts; const a = Math.max(.3, g.t - .05), H = g.hold;
const P = (side, apex, hold, prep = .45) => ({ g, side, apex, hold: H ?? hold, prep });
const dom = g.hand === "left" ? "left" : "right", both = g.hand === "both";
let parts;
if (g.type === "deictic") parts = [P(g.hand && g.hand !== "both" ? g.hand : null, a, .55, .5)];
else if (g.type === "metaphoric" && g.shape === "contrast") parts = [P("left", a, 1.25), P("right", a + .75, .5)];
else if (g.type === "iconic" && (g.shape === "small" || g.shape === "tall") && !both) parts = [P(dom, a, .45)];
else if (g.type === "metaphoric") parts = both ? [P("left", a, .5), P("right", a, .5)] : [P(dom, a, .5)];
else parts = [P("left", a, g.shape === "large" ? .3 : .45), P("right", a, g.shape === "large" ? .3 : .45)];
return (g._parts = parts);
}
_gPose(part, sd, out) {
const g = part.g, sg = sd === "left" ? 1 : -1, sh = this.armRest[sd].sh, y = sh.y, z = sh.z;
const set = (x, dy, dz, f, n, shape) => { out.p.set(x, y + dy, z + dz); out.f.set(...f); out.n.set(...n); out.shape = shape; return out; };
if (g.type === "deictic") {
if (!g.target) return set(sg * .1, -.4, .29, [0, -.5, 1], [0, -1, 0], "flat");
const tp = g.target.isObject3D ? g.target.getWorldPosition(_v[9]) : _v[9].copy(g.target), tl = this.root.worldToLocal(tp), d = _v[8].subVectors(tl, sh);
d.y = clamp(d.y / Math.max(.2, Math.hypot(d.x, d.z)), -1.4, .3) * Math.hypot(d.x, d.z); d.normalize(); if (d.z < .2) { d.z = .2; d.normalize(); }
out.p.copy(sh).addScaledVector(d, .36); out.p.y -= .05; out.f.copy(d); out.n.set(-sg * .3, -1, 0); out.shape = "point"; return out; }
if (g.type === "metaphoric") {
if (g.shape === "contrast") return set(sg * .2, sd === "left" ? -.27 : -.36, .22, [sg * .1, .15, 1], [-sg * .6, .8, 0], "open");
return set(sg * .12, -.3, .28, [sg * .2, .05, 1], [-sg * .2, 1, 0], "open");
}
switch (g.shape) {
case "small": return set(sg * .07, -.27, .27, [-sg * .2, .2, 1], [-sg, .7, 0], "pinch");
case "round": return set(sg * .13, -.24, .27, [-sg * .3, .2, 1], [-sg, .2, 0], "cup");
case "large": return set(sg * .3, -.22, .24, [sg * .45, .05, 1], [-sg * .7, .45, 0], "open");
case "long": return set(sg * .27, -.3, .3, [sg * .1, -.05, 1], [-sg, 0, 0], "flat");
case "tall": return set(sg * .15, -.05, .2, [0, .3, 1], [0, -1, 0], "flat");
case "flat": return set(sg * .18, -.33, .27, [0, -.1, 1], [0, -1, 0], "flat");
default: return set(sg * .065, -.28, .27, [0, .35, 1], [-sg, .5, 0], "cup");
}
}
_gestures(dt, sp, beat, amp) {
const G = this._g ||= Object.fromEntries(["left", "right"].map(s => [s, { w: new Spr(0, 8), p: [0, 1, 2].map(() => new Spr(0, 9)), f: new THREE.Vector3(0, 0, 1), n: new THREE.Vector3(0, 1, 0), shape: "open", tw: 0 }]));
const res = this._gRes ||= { on: false, left: { w: 0, shape: "open" }, right: { w: 0, shape: "open" } };
if (!this.armRest.left || !this.armRest.right) { res.on = false; return res; }
const want = { left: null, right: null };
if (sp?.gq?.length) { const c = sp.clock();
for (const g of sp.gq) { if (g.type === "beat") continue;
for (const part of this._gParts(g)) { const side = part.side || (g.target ? (this.root.worldToLocal((g.target.isObject3D ? g.target.getWorldPosition(_v[9]) : _v[9].copy(g.target))).x >= 0 ? "left" : "right") : "right");
if (c >= part.apex - part.prep && c <= part.apex + part.hold) { want[side] = part; part.sideNow = side;
if (g.type === "deictic" && g.target && !part.gz && c >= part.apex - .35) { part.gz = 1; this._gz = { p: g.target, until: this.t + (part.apex + part.hold * .85 - c) }; } } } } }
const tmp = this._gTmp ||= { p: new THREE.Vector3(), f: new THREE.Vector3(), n: new THREE.Vector3(), shape: "open" };
res.on = false;
for (const sd of ["left", "right"]) { const S = G[sd], part = want[sd];
S.w.t = part ? amp : 0; S.w.step(dt);
if (part) { this._gPose(part, sd, tmp); const snap = S.w.v < .04; for (let i = 0; i < 3; i++) { S.p[i].t = tmp.p.getComponent(i); if (snap) S.p[i].set(S.p[i].t); S.p[i].step(dt); }
S.f.lerp(tmp.f.normalize(), snap ? 1 : 1 - Math.exp(-10 * dt)); S.n.lerp(tmp.n.normalize(), snap ? 1 : 1 - Math.exp(-10 * dt)); S.shape = tmp.shape; }
const w = S.w.v; res[sd].w = w; res[sd].shape = S.shape; if (w < 2e-3) continue; res.on = true;
const p = _v[7].set(S.p[0].v, S.p[1].v, S.p[2].v); p.y -= .026 * beat * (sd === "right" ? 1 : .7);
const hp = this.live ? .004 * wob(this.t * 1.3, this.seedPh + (sd === "left" ? 7 : 9)) : 0; p.x += hp; p.y += hp * .7;
this._armIK(sd, p, S.f, S.n, w); }
return res;
}
_armIK(sd, pLocal, fL, nL, w) {
const B = this.bones, ua = B[sd + "UpperArm"], la = B[sd + "LowerArm"], hd = B[sd + "Hand"], R = this.armRest[sd]; if (!ua || !la || !hd || !R) return;
const sg = sd === "left" ? 1 : -1, rq = this.root.getWorldQuaternion(_q[5]);
ua.parent.updateWorldMatrix(true, false);
const A = ua.getWorldPosition(_v[3]), l1 = la.position.length() * this.vs, l2 = hd.position.length() * this.vs;
const T = this.root.localToWorld(_v[0].copy(pLocal)), AT = _v[4].subVectors(T, A); let d = AT.length(); const dir = AT.divideScalar(d || 1);
d = clamp(d, Math.abs(l1 - l2) + .02 * this.sc, (l1 + l2) * .97);
const ca = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), sa = Math.sqrt(1 - ca * ca);
const pole = _v[5].set(sg * .5, -1, -.35).applyQuaternion(rq); pole.addScaledVector(dir, -pole.dot(dir)).normalize();
const K = _v[6].copy(A).addScaledVector(dir, l1 * ca).addScaledVector(pole, l1 * sa), Tc = _v[1].copy(A).addScaledVector(dir, d);
const pqi = ua.parent.getWorldQuaternion(_q[0]).invert();
const w1 = _v[8].subVectors(K, A).normalize().applyQuaternion(pqi), q1 = _q[1].setFromUnitVectors(_v[9].copy(la.position).normalize(), w1);
const fw = _v[2].copy(R.fold).applyQuaternion(q1), fd = _v[7].subVectors(Tc, K).applyQuaternion(pqi);
fw.addScaledVector(w1, -fw.dot(w1)); fd.addScaledVector(w1, -fd.dot(w1));
if (fw.lengthSq() > 1e-8 && fd.lengthSq() > 1e-8) { fw.normalize(); fd.normalize(); const ang = Math.atan2(_v[4].crossVectors(fw, fd).dot(w1), fw.dot(fd)); q1.premultiply(_q[2].setFromAxisAngle(w1, ang)); }
ua.quaternion.slerp(q1, w); ua.updateWorldMatrix(false, false);
const E = la.getWorldPosition(_v[6]), uqi = ua.getWorldQuaternion(_q[0]).invert(), w2 = _v[8].subVectors(Tc, E).normalize().applyQuaternion(uqi);
la.quaternion.slerp(_q[1].setFromUnitVectors(_v[9].copy(hd.position).normalize(), w2), w); la.updateWorldMatrix(false, false);
const f = _v[2].copy(fL).normalize(), n = _v[4].copy(nL); n.addScaledVector(f, -n.dot(f)).normalize(); const b = _v[7].crossVectors(f, n);
const Md = _m.makeBasis(f, n, b), Mr = (this._mr ||= new THREE.Matrix4()).makeBasis(R.f, R.n, R.b).transpose();
const qd = _q[2].setFromRotationMatrix(Md.multiply(Mr)), qw = _q[3].copy(rq).multiply(qd).multiply(R.RL);
const lqi = la.getWorldQuaternion(_q[0]).invert(); hd.quaternion.slerp(lqi.multiply(qw), w * .9);
}
_headEyes(dt, cam) {
const Lk = this.look, B = this.bones, L = this.live;
const head = B.head; if (!head) return;
const tgt = _v[0];
const po = this.pointing;
if (po && po.t < po.sec - .6 && po.t > .05) tgt.copy(po.p);
else if (Lk.target) { if (Lk.target.isObject3D) Lk.target.getWorldPosition(tgt); else tgt.copy(Lk.target); }
else if (cam) tgt.copy(cam); else tgt.set(this.pos.x + Math.sin(this.yaw) * 3, 1.5 * this.sc, this.pos.z + Math.cos(this.yaw) * 3);
if (!Lk.target && !(po && po.t < po.sec - .6) && this.k > .45) { Lk.wg = (Lk.wg ?? 2) - dt; if (Lk.wg < -1.1) Lk.wg = 3 + 3 * this.rand();
if (Lk.wg > 0) { const d = 6.5 * this.sc; tgt.set(this.pos.x + Math.sin(this.yaw) * d, 1.15 * this.sc + this.pos.y, this.pos.z + Math.cos(this.yaw) * d); } }
{ const tr = this._turn; if (tr && !Lk.target && !po && this.faceYaw != null) { const hp = head.getWorldPosition(_v[1]), ya = this.yaw + clamp(wrapA(tr.y1 - this.yaw), -.75, .75);
tgt.set(hp.x + Math.sin(ya) * 3 * this.sc, hp.y, hp.z + Math.cos(ya) * 3 * this.sc); } }
if (this._gz && this.t < this._gz.until && !po) { const g = this._gz.p; if (g.isObject3D) g.getWorldPosition(tgt); else tgt.copy(g); } else if (this._gz) this._gz = null;
if (this._bowA > .05) { const hp = head.getWorldPosition(_v[1]); tgt.set(hp.x + Math.sin(this.yaw) * 2, this.pos.y, hp.z + Math.cos(this.yaw) * 2); }
if (L) { Lk.awayT -= dt;
const sp = this.speaking, startAway = sp && sp.startAway && sp.clock() < .9;
if (startAway && Lk.away <= 0) { Lk.away = .3 + .2 * this.rand(); this._pickAway(true); sp.startAway = false; }
if (Lk.awayT <= 0 && !po && this._bowA < .05 && this.k < .3) { Lk.awayT = (this.listening ? 9 : sp ? 3.5 : 5) + 6 * this.rand(); if (!this.listening && !sp) {     Lk.away = .5 + 1.1 * this.rand(); this._pickAway(); } } }
{ const sp2 = this.speaking; if (sp2 && Lk.away > 0 && sp2.clock() > (sp2.dur || 3) - .8) Lk.away = 0; }
if (Lk.away > 0) { Lk.away -= dt; if (Lk.away <= 0 && L && this.rand() < .4) this.s.nod.d += .4 + .4 * this.rand(); const hp = head.getWorldPosition(_v[1]); tgt.copy(hp).add(Lk.awayDir); }
const hpos = head.getWorldPosition(_v[2]);
const dNew = _v[3].subVectors(tgt, hpos).normalize(), dOld = _v[4].subVectors(Lk.cur, hpos).normalize();
const jump = dNew.angleTo(dOld);
if (jump > .04) { if (jump > .25 && !(po && po.t < 1.2) && this.rand() < clamp(.35 + jump, 0, .9)) this.blink.next = Math.min(this.blink.next, .02); Lk.cur.copy(tgt); if (jump > .1 && L && !(po && po.t < 1.2)) Lk.hHold = .17 + .09 * this.rand(); }
else Lk.cur.lerp(tgt, 1 - Math.exp(-12 * dt));
const ch = (B.upperChest || B.chest || B.spine); const cq = ch.getWorldQuaternion(_q[0]).invert();
const dl = _v[5].subVectors(Lk.cur, hpos).applyQuaternion(cq);
const yawT = Math.atan2(dl.x, dl.z), pitT = Math.atan2(-dl.y, Math.hypot(dl.x, dl.z));
const D = Lk.dr || (Lk.dr = { y: new Spr(0, 1.1), p: new Spr(0, 1.1), T: 2 + 2 * this.rand(), rc: -1, f: 0, ey: 0, ep: 0 });
const idg = L && !Lk.target && !po && this.k < .3 && this._bowA < .05 && Lk.away <= 0 && !this.speaking && !(this._gz && this.t < this._gz.until), dsc = 1;
if (idg) { D.T -= dt; if (D.T <= 0) { if (Math.abs(D.y.t) + Math.abs(D.p.t) > .02) { D.rc = .15 + .1 * this.rand(); D.ey = D.ep = 0; if (this.rand() < .3) this.blink.next = Math.min(this.blink.next, .03); D.T = 1.6 + 1.8 * this.rand(); }
else { const s = this.rand() < .5 ? -1 : 1; D.y.t = s * (.07 + .06 * this.rand()) * dsc; D.p.t = (this.rand() - .35) * .07 * dsc; D.ey = .35 * D.y.t; D.ep = .35 * D.p.t; D.T = 3 + 4 * this.rand(); } } }
else { D.y.t = D.p.t = 0; D.ey = D.ep = 0; D.rc = -1; }
if (D.rc > 0) { D.rc -= dt; if (D.rc <= 0) { D.y.t = D.p.t = 0; D.f = .6; if (this.rand() < .5) this.s.nod.d += .5 + .4 * this.rand(); } }
if (D.f > 0) D.f -= dt; { const dw = D.f > 0 ? 5.5 : 1.1; D.y.step(dt, dw); D.p.step(dt, dw); } D.eyv = (D.eyv ?? 0) + (D.ey - (D.eyv ?? 0)) * (1 - Math.exp(-(D.ey ? 1.1 : 40) * dt)); D.epv = (D.epv ?? 0) + (D.ep - (D.epv ?? 0)) * (1 - Math.exp(-(D.ep ? 1.1 : 40) * dt));
if (Lk.hHold > 0) Lk.hHold -= dt; else { Lk.hy.t = clamp((yawT + D.y.v) * .72, -1.0, 1.0) * (L ? 1 : .6); Lk.hp.t = clamp((pitT + D.p.v) * .6, -.35, .45); }
{ const p0 = Lk.hy.v; Lk.hy.step(dt); Lk.hp.step(dt); const mx = 2.2 * dt; if (Math.abs(Lk.hy.v - p0) > mx) { Lk.hy.v = p0 + Math.sign(Lk.hy.v - p0) * mx; Lk.hy.d *= .5; } }
const nk = B.neck; const qy = _q[1], qn = _q[2];
const hyv = Lk.hy.v, big = Math.sign(hyv) * Math.max(0, Math.abs(hyv) - .3) * .45; Lk.cy = (Lk.cy ?? 0) + (big - (Lk.cy ?? 0)) * (1 - Math.exp(-4 * dt));
const cb = B.upperChest || B.chest; if (cb && Math.abs(Lk.cy) > 1e-4) cb.quaternion.premultiply(_q[3].setFromEuler(_e.set(0, Lk.cy, 0)));
const hy2 = hyv - Lk.cy;
if (nk) { qn.setFromEuler(_e.set(Lk.hp.v * .4, hy2 * .4, 0)); nk.quaternion.premultiply(qn); }
qy.setFromEuler(_e.set(Lk.hp.v * .6, hy2 * .6, 0)); head.quaternion.premultiply(qy);
if (this.mc && this.mcW.v > .01) { head.updateWorldMatrix(true, false); const hq = head.getWorldQuaternion(_q[3]), u = _v[6].copy(UP).applyQuaternion(hq.invert());
const roll = Math.atan2(-u.x, u.y), want = (this._tiltA || 0); head.quaternion.multiply(_q[4].setFromAxisAngle(_v[7].set(0, 0, 1), (roll + want) * .7 * this.mcW.v));
if (this._bowA < .03) { head.updateWorldMatrix(true, false); const f = _v[6].set(0, 0, 1).applyQuaternion(head.getWorldQuaternion(_q[3])), e = Math.asin(clamp(f.y, -1, 1));
const et = Math.atan2(Lk.cur.y - hpos.y, Math.hypot(Lk.cur.x - hpos.x, Lk.cur.z - hpos.z)) * .6; head.quaternion.multiply(_q[4].setFromAxisAngle(_v[7].set(1, 0, 0), -clamp(et - e, -.2, .2) * .5 * this.mcW.v)); } }
if (L) { Lk.sacT -= dt; if (Lk.sacT <= 0) { Lk.sacT = .35 + .7 * this.rand(); const d = Lk.cur.distanceTo(hpos) * .012; Lk.sac.set((this.rand() - .5) * d, (this.rand() - .5) * d * .7, (this.rand() - .5) * d); } }
let scan = Lk.scan || (Lk.scan = new THREE.Vector3());
if (L && cam && !Lk.target && !po && Lk.away <= 0 && this.k < .3 && this._bowA < .05 && cam.distanceTo(Lk.cur) < .05) { Lk.scanT = (Lk.scanT ?? .8) - dt;
if (Lk.scanT <= 0) { Lk.scanT = .5 + 1.1 * this.rand(); const r = this.rand(), side = (Lk.scanSide = -(Lk.scanSide || 1)), sp2 = this.speaking ? .25 : .12, cr = _v[6].set(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
if (r < sp2) scan.set(0, -.065 * this.sc, 0); else scan.copy(cr).multiplyScalar(side * .032 * this.sc); } }
else scan.multiplyScalar(Math.exp(-10 * dt));
this.gazeObj.position.copy(Lk.cur).add(Lk.sac).add(scan);
if (D.eyv || D.epv) { const gd = Lk.cur.distanceTo(hpos), cr = _v[6].set(Math.cos(this.yaw), 0, -Math.sin(this.yaw)); this.gazeObj.position.addScaledVector(cr, Math.tan(D.eyv) * gd); this.gazeObj.position.y -= Math.tan(D.epv) * gd; }
{ const el = Math.atan2(Lk.cur.y - hpos.y, Math.hypot(Lk.cur.x - hpos.x, Lk.cur.z - hpos.z)); this._lidDown = clamp(-el - .16, 0, .5) * .3;     this._lidUp = clamp(el - .1, 0, .4) * .3; }
}
_pickAway(small = false) { const a = Math.max(this.pz.away, .75) * (small ? .55 : 1), r = this.rand(), s = this.rand() < .5 ? -1 : 1, y = this.yaw + s * (small ? .32 + .12 * this.rand() : .22 + .3 * this.rand()) * a;     const dn = (r < .4 ? -(.12 + .18 * this.rand()) : r < .9 ? -.03 : .12) * a;
this.look.awayDir.set(Math.sin(y) * 2, dn * 2, Math.cos(y) * 2); }
_faceTick(dt) {
const em = this.vrm.expressionManager; if (!em) return; const Bk = this.blink, Fc = this.face, L = this.live, sp = this.speaking;
Bk.next -= dt; if (this._tekao && Bk.t < 0) Bk.next = Math.max(Bk.next, .10);
if (Bk.t < 0 && Bk.next <= 0 && L && this.t - (Bk.last ?? -9) < 1.1) Bk.next = 1.1 - (this.t - Bk.last);
if (Bk.t < 0 && Bk.next <= 0) { Bk.t = 0; Bk.last = this.t; const r = this.rand(); Bk.amp = 1;     const slow = Fc.emo === "thinking" || this.rand() < .08 ? 1.5 : 1;
Bk.c = (.06 + .02 * this.rand()) * slow;     Bk.h = .02 + .04 * this.rand(); Bk.o = (.12 + .1 * this.rand()) * slow; }
if (Bk.t >= 0) { Bk.t += dt; const u = Bk.t, c = Bk.c || .07, h = Bk.h || .04, o = Bk.o || .16; Bk.v = Bk.amp * (u < c ? sstep(sstep(u / c)) : u < c + h ? 1 : 1 - sstep(sstep(sstep(Math.min(1, (u - c - h) / o)))));
if (u >= c + h + o) { Bk.t = -1; Bk.v = 0; const med = sp ? 3 : this.listening ? 4 : Fc.emo === "thinking" ? 2.8 : 3.4; Bk.next = !sp && this.rand() < .09 ? .12 + .1 * this.rand() : Math.min(sp ? 5 : 5.5, Math.max(sp ? 1.4 : .9, med * Math.exp(.45 * this._gauss())));         } }
em.setValue("blink", Math.min(1, Math.max(Bk.v + (this._lidDown || 0) + .02, this.eyesClosed || 0)));
if (Fc.hold > 0 && Fc.hold < 1e8) { Fc.hold -= dt; if (Fc.hold <= 0) { Fc.emo = this.listening ? "warm" : "calm"; Fc.emoW.t = 1; } }
Fc.emoW.step(dt); const E = EMOTIONS[Fc.emo] || EMOTIONS.calm, t = this.t, sd = this.seedPh;
if (Fc.flash > 0) Fc.flash -= dt;
const fl = Fc.flash > 0 ? Math.sin(Math.PI * clamp(1 - Fc.flash / .45, 0, 1)) : 0;
if (L && !sp && !this.listening && Fc.emo === "calm") { Fc.idleT = (Fc.idleT ?? 4 + 4 * this.rand()) - dt;
if (Fc.idleT <= 0) { Fc.idleT = 3.5 + 5 * this.rand(); const r = this.rand(); Fc.mic = r < .4 ? { smile: .1, cheek: .22, lidLow: .04 } : r < .6 ? { browUp: .12, smile: .04 } : r < .78 ? { browSad: .08 } : r < .92 ? { browUp: .08, wide: .04 } : { smile: -.05 };     Fc.micT = 1.5 + 1.5 * this.rand(); Fc.micA = 0; } }
if (Fc.micT > 0) { Fc.micT -= dt; Fc.micA = Math.min(1, (Fc.micA || 0) + dt / .6); } else Fc.micA = Math.max(0, (Fc.micA || 0) - dt / .9);
Fc.asymT -= dt; if (Fc.asymT <= 0) { Fc.asymT = 2 + 4 * this.rand(); Fc.asym.t = Fc.side + (this.rand() - .5) * .14; } Fc.asym.step(dt);
const talkMouth = sp ? .45 : 1, asym = L ? Fc.asym.v : 0;
for (const [ch, o] of Object.entries(Fc.ch)) {
let v = (E[ch] || 0) * Fc.emoW.v + (Fc.mic?.[ch] || 0) * (Fc.micA || 0);
if (ch === "smile") v *= talkMouth;
if (ch === "browUp") v += .2 * fl + .1 * (this._beat || 0);
if (ch === "wide") v += (this._lidUp || 0);
if (sp && (ch === "smile" || ch === "lidLow" || ch === "cheek")) { const c = sp.clock(), e = sstep((c - (sp.dur - .9)) / .5); v += (ch === "smile" ? .16 : ch === "cheek" ? .3 : .12) * e; }
if (ch === "lidLow" || ch === "cheek") v *= 1 - .7 * (this.blink.v || 0);
if (L) v += (ch === "smile" ? .035 : ch.startsWith("brow") ? (sp ? .07 : .03) : .015) * wob(t * (sp ? .9 : .5), sd + ch.length);
if (ch === "browUp" && this.listening) v += .08;
o.v.t = clamp(v, 0, CHMAX[ch] ?? 1); o.v.step(dt);
const ak = ch === "smile" ? 1 : ch.startsWith("brow") ? (ch === "browUp" && this._beat ? 1.6 : .7) : 0;
for (const [m, i, w, s] of o.binds) m.morphTargetInfluences[i] = clamp(o.v.v * w * (1 + s * asym * ak * 2), 0, 1);
}
if (this.tint) this.tint.set(.12 + (Fc.ch.cheek?.v.v || 0) * .24);
const want = { aa: 0, ih: 0, ou: 0, ee: 0, oh: 0 };
if (sp) { const c = sp.clock() + .04, M = sp.tl.m || []; while (sp.i < M.length - 1 && M[sp.i][0] + M[sp.i][1] <= c) sp.i++;
const mo = M[sp.i]; if (mo && c >= mo[0] && c < mo[0] + mo[1] + .02) { const [st, len, v, cl] = mo; const vis = VIS[v]; const ph = (c - st) / Math.max(.01, len);
const open = sp.level ? clamp(.55 + .6 * sp.level(), .5, 1.1) : 1; const close = cl && ph < .35 ? sstep(ph / .35) : 1, onset = v === "pau" || v === "cl" ? 1 : .72 + .28 * sstep(ph / .22);
if (vis) for (const [kk, w] of Object.entries(vis)) want[kk] = w * open * close * onset;
const nx = M[sp.i + 1], nv = nx && VIS[nx[2]]; if (nv && ph > .7 && nx[0] - (st + len) < .05) { const b = sstep((ph - .7) / .3) * .45 * (nx[3] ? .4 : 1); for (const kk of MOUTH) want[kk] = want[kk] * (1 - b) + (nv[kk] || 0) * open * b; } } }
for (const kk of MOUTH) { const s = Fc.mouth[kk]; s.t = want[kk]; s.step(dt, want[kk] > s.v ? 30 : 22); em.setValue(kk, clamp(s.v, 0, 1)); }
}
_gauss() { let u = 0, v = 0; while (!u) u = this.rand(); while (!v) v = this.rand(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
}

return{AoiMotion,EMOTIONS,Spr,relaxPose,FING};})();
const {AoiFollow}=(()=>{
const wrapA = a => { a = (a + Math.PI) % (2 * Math.PI); if (a < 0) a += 2 * Math.PI; return a - Math.PI; }, cl_ = (x, a, b) => Math.max(a, Math.min(b, x));
class AoiFollow {
constructor(THREE, m, { free = () => true } = {}) { this.m = m; this.free = free; m._go = this.g = { on: false, v: 0, a: 0, h: 0, goal: null, d1: null, turn: false }; this.reset(); }
reset() { this.v = 0; this.a = 0; this.on = false; this._vl = null; this.piv = false; Object.assign(this.g, { on: false, v: 0, a: 0, goal: null, d1: null, turn: false }); return this; }
step(dt, tx, tz, { moving = false, viewer = null, far = 1.3, faceYaw = null, fin = null } = {}) {
const m = this.m, P = m.pos, g = this.g; dt = Math.min(dt, .05); if (!(dt > 0)) return 'stand';
let vx = 0, vz = 0, sp = 0;
if (viewer) { const L = this._vl || (this._vl = { x: viewer.x, z: viewer.z, vx: 0, vz: 0 }), ux = (viewer.x - L.x) / dt, uz = (viewer.z - L.z) / dt, ok = Math.hypot(ux, uz) < 12, k = 1 - Math.exp(-7 * dt); L.x = viewer.x; L.z = viewer.z; L.vx += ((ok ? ux : 0) - L.vx) * k; L.vz += ((ok ? uz : 0) - L.vz) * k; vx = L.vx; vz = L.vz; sp = Math.hypot(vx, vz); }
const near = viewer ? cl_((2.3 - Math.hypot(P.x - viewer.x, P.z - viewer.z)) / .7, 0, 1) : 0, E = fin || (moving ? null : [tx, tz]), dx = tx - P.x, dz = tz - P.z;
if (moving && (!E || sp > .12 || Math.hypot(E[0] - P.x, E[1] - P.z) > .5)) this.on = true; else if (!moving && !this.on && Math.hypot(dx, dz) > far) this.on = true;
let wx, wz, d1 = null, go = true; if (moving) { wx = vx + dx * .75; wz = vz + dz * .75; } else { wx = dx * 2; wz = dz * 2; }
let w = Math.min(Math.hypot(wx, wz), Math.max(1.10, sp * 1.06 + .01) + .5 * near, 2.4); if (!moving) w = Math.min(w, 1.10);
if (E) { const ex = E[0] - P.x, ez = E[1] - P.z, de = Math.hypot(ex, ez), al = this.v > .05 || this.piv ? ex * Math.sin(g.h) + ez * Math.cos(g.h) : de; d1 = Math.max(0, al); const vb = Math.min(Math.sqrt(2 * 1.0 * d1), 3.2 * d1); if (!moving || vb < w + .02) { w = Math.min(w, vb); if (de < .55) go = false; } }
if (!this.on) w = 0;
const dir = go && w > .05 ? Math.atan2(wx, wz) : moving && E && d1 > .6 ? Math.atan2(E[0] - P.x, E[1] - P.z) : g.h, e0 = wrapA(dir - m.yaw), A = Math.abs(e0);
if (this.on && !this.piv) w *= A < .5 ? 1 : cl_(1.12 - .62 * (A - .3), 0, 1);
const up = 1.12 + 1.4 * near, dn = 1.45, ad = cl_((w - this.v) * 5.5, -dn, up); this.a += cl_(ad - this.a, -11 * dt, 11 * dt); this.v = Math.max(0, this.v + this.a * dt); if (w < .02 && this.v < .02) { this.v = 0; this.a = 0; }
const last = E && this.on && (!moving || fin) && d1 != null && d1 < .20 && this.v < .62; if (last) this.piv = true; else if (moving && !fin) this.piv = false; if (this.piv && moving && fin && d1 > .6) this.piv = false;
if (this.piv && (this.v <= .06 || !this.on)) { this.on = false; }
const face = faceYaw != null ? faceYaw : m.yaw, turnTo = this.piv ? face : this.on ? dir : face;
if (this.on || this.piv || this.v > .02) {
const e = wrapA(turnTo - m.yaw), lim = .55; if (!this.piv) g.h = m.yaw + cl_(e0, -lim, lim); const st = this.v * dt; let nx = P.x + Math.sin(g.h) * st, nz = P.z + Math.cos(g.h) * st;
if (!this.free(nx, nz, .3) && this.free(P.x, P.z, .3)) { this.v = 0; this.a = 0; nx = P.x; nz = P.z; }
Object.assign(g, { on: true, v: this.v, a: this.a, w, goal: turnTo, d1, turn: this.piv ? Math.abs(e) > .12 || Math.abs(m._yv || 0) > .4 : A > .45 }); m._turn = null; m.pivot = this.piv; m.faceTo(turnTo); m.drive(nx, nz);
if (this.piv && !this.on && !g.turn) { this.piv = false; }
return this.piv ? 'pivot' : 'walk';
}
Object.assign(g, { on: false, v: 0, a: 0, goal: null, d1: null, turn: false }); m.pivot = false; if (m.driven) m.walkTo(null); if (faceYaw != null) m.faceTo(faceYaw); return 'stand';
}
}

return{AoiFollow};})();
/* 骨だけの碧。骨組みは公開中の碧（1.62 m に縮尺）。座標は 上＝y・碧の前＝z（ヨー 0）。人の骨の世界の行列・目の先・表情の強さを出す */
const HONE = {"hips":[null,0.0,0.95555,0.00401],"spine":["hips",-0.0,1.0046,0.0158],"chest":["spine",0.0,1.11106,0.01867],"upperChest":["chest",-0.0,1.21246,0.00487],"neck":["upperChest",-0.0,1.345,-0.03126],"head":["neck",-0.0,1.4283,-0.02122],"leftShoulder":["upperChest",0.0211,1.31201,-0.02336],"leftUpperArm":["leftShoulder",0.09644,1.30129,-0.02336],"leftLowerArm":["leftUpperArm",0.31079,1.30129,-0.02336],"leftHand":["leftLowerArm",0.5201,1.3013,-0.02334],"leftThumbMetacarpal":["leftHand",0.52309,1.29281,-0.00981],"leftThumbProximal":["leftThumbMetacarpal",0.55308,1.29106,0.01585],"leftThumbDistal":["leftThumbProximal",0.57221,1.29024,0.03081],"leftIndexProximal":["leftHand",0.57562,1.30755,-0.00668],"leftIndexIntermediate":["leftIndexProximal",0.60382,1.30755,-0.00723],"leftIndexDistal":["leftIndexIntermediate",0.62116,1.30705,-0.0079],"leftMiddleProximal":["leftHand",0.57637,1.30755,-0.02161],"leftMiddleIntermediate":["leftMiddleProximal",0.60779,1.30755,-0.02161],"leftMiddleDistal":["leftMiddleIntermediate",0.62717,1.30755,-0.02161],"leftRingProximal":["leftHand",0.57573,1.30755,-0.03486],"leftRingIntermediate":["leftRingProximal",0.60488,1.30755,-0.03486],"leftRingDistal":["leftRingIntermediate",0.62169,1.30755,-0.03486],"leftLittleProximal":["leftHand",0.5719,1.30755,-0.04808],"leftLittleIntermediate":["leftLittleProximal",0.59856,1.30755,-0.04808],"leftLittleDistal":["leftLittleIntermediate",0.61392,1.30755,-0.04808],"rightShoulder":["upperChest",-0.0211,1.31201,-0.02336],"rightUpperArm":["rightShoulder",-0.09644,1.30129,-0.02336],"rightLowerArm":["rightUpperArm",-0.31079,1.30129,-0.02336],"rightHand":["rightLowerArm",-0.5201,1.3013,-0.02334],"rightThumbMetacarpal":["rightHand",-0.52309,1.29281,-0.00981],"rightThumbProximal":["rightThumbMetacarpal",-0.55308,1.29106,0.01585],"rightThumbDistal":["rightThumbProximal",-0.57221,1.29024,0.03081],"rightIndexProximal":["rightHand",-0.57562,1.30755,-0.00668],"rightIndexIntermediate":["rightIndexProximal",-0.60382,1.30755,-0.00723],"rightIndexDistal":["rightIndexIntermediate",-0.62116,1.30705,-0.0079],"rightMiddleProximal":["rightHand",-0.57637,1.30755,-0.02161],"rightMiddleIntermediate":["rightMiddleProximal",-0.60779,1.30755,-0.02161],"rightMiddleDistal":["rightMiddleIntermediate",-0.62717,1.30755,-0.02161],"rightRingProximal":["rightHand",-0.57573,1.30755,-0.03486],"rightRingIntermediate":["rightRingProximal",-0.60488,1.30755,-0.03486],"rightRingDistal":["rightRingIntermediate",-0.62169,1.30755,-0.03486],"rightLittleProximal":["rightHand",-0.5719,1.30755,-0.04808],"rightLittleIntermediate":["rightLittleProximal",-0.59856,1.30755,-0.04808],"rightLittleDistal":["rightLittleIntermediate",-0.61392,1.30755,-0.04808],"leftUpperLeg":["hips",0.07268,0.91808,0.00056],"leftLowerLeg":["leftUpperLeg",0.07268,0.54042,-0.00734],"leftFoot":["leftLowerLeg",0.07258,0.10627,-0.03373],"leftToes":["leftFoot",0.07258,0.04688,0.07054],"rightUpperLeg":["hips",-0.07268,0.91808,0.00056],"rightLowerLeg":["rightUpperLeg",-0.07268,0.54042,-0.00734],"rightFoot":["rightLowerLeg",-0.07258,0.10627,-0.03373],"rightToes":["rightFoot",-0.07258,0.04688,0.07054]};
export const JOINT = Object.keys(HONE), REST = Object.fromEntries(JOINT.map(k => [k, HONE[k].slice(1)]));
const MOR = ['AoiSmileL', 'AoiSmileR', 'AoiLidLow', 'AoiCheek', 'AoiBrowUpL', 'AoiBrowUpR', 'AoiBrowJoyL', 'AoiBrowJoyR', 'Fcl_MTH_A', 'Fcl_EYE_Fun', 'Fcl_BRW_Sorrow', 'Fcl_EYE_Spread', 'Fcl_EYE_Sorrow'];
export function hone(moc, o = {}) {
  const root = new THREE.Object3D(), scene = new THREE.Object3D(), node = {}; root.add(scene); root.position.set(o.x || 0, o.y || 0, o.z || 0); root.rotation.y = o.yaw || 0;
  for (const k of JOINT) { const [p, x, y, z] = HONE[k], n = node[k] = new THREE.Object3D(), q = p ? HONE[p] : [0, 0, 0, 0]; n.name = k; n.position.set(x - q[1], y - q[2], z - q[3]); n.userData.p0 = n.position.clone(); (p ? node[p] : scene).add(n); }
  const face = new THREE.Object3D(); face.isMesh = true; face.material = []; face.morphTargetDictionary = Object.fromEntries(MOR.map((m, i) => [m, i])); face.morphTargetInfluences = MOR.map(() => 0); scene.add(face);
  const ex = {}, vrm = { scene, humanoid: { getNormalizedBoneNode: n => node[n] || null, getRawBoneNode: n => node[n] || null, resetNormalizedPose() { for (const k of JOINT) { node[k].position.copy(node[k].userData.p0); node[k].quaternion.set(0, 0, 0, 1); } }, update() {} }, lookAt: { target: null }, expressionManager: { getValue: k => ex[k] || 0, setValue(k, v) { ex[k] = v; }, getExpression: () => null, expressions: [], update() {} }, update() {} };
  const m = new AoiMotion(vrm, { root, posture: 'natural', startCalm: 1, uprightWeight: .30, wind: .3, match: false, shadow: false, robe: false, hairSoft: false, hideLegs: false, quality: 'high', reducedMotion: !!o.calm, seed: o.seed || 0, groundAt: o.ground || null, mocap: moc });
  const F = new AoiFollow(THREE, m, { free: o.free || (() => true) }), cam = new THREE.Object3D(), M = {}; for (const k of JOINT) M[k] = node[k].matrixWorld.elements;
  /* 口の形・まばたき・目の先は、毎こまの終わりの値を読む */
  return { THREE, m, F, node, root, M, ex, cam, face: () => { const c = m.face.ch, g = k => c[k]?.v.v || 0; return { smile: g('smile'), squint: g('squint'), lid: g('lidLow'), cheek: g('cheek'), up: g('browUp'), sad: g('browSad'), joy: g('browJoy'), wide: g('wide'), esad: g('eyeSad'), blink: ex.blink || 0, aa: ex.aa || 0, ih: ex.ih || 0, ou: ex.ou || 0, ee: ex.ee || 0, oh: ex.oh || 0 }; }, gaze: m.gazeObj.position,
    step(dt, eye, post) { cam.position.set(eye[0], eye[1], eye[2]); cam.updateMatrixWorld(); m.update(dt, cam, { vrmUpdate: false }); post && post(); root.updateMatrixWorld(true); } };
}
