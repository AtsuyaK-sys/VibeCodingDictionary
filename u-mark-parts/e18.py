from ed import ed
ed('40-shio.js',[
("(nar ? .80 : 1.17) * ms","(nar ? .82 : 1.25) * ms"),
("p = at([lerp(A[0] + ra * .75, B[0] - rb * .2, v),","p = at([lerp(A[0] + ra * .75, B[0] + rb * (nar ? .3 : -.2), v) + (nar ? .07 * sin(PI * v) : 0),"),
])
