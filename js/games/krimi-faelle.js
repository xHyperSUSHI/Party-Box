/* Kein Alibi – die Fälle: genau einer je Karte, erzeugt und geprüft (genau eine Lösung, ohne Raten lösbar) */
const KAL={haus:[[3,[30,5,28,13,20,9],"0:bottom 1:o_bett 2:leftof:1 4:r_tisch_F 5:room_S"]],
camping:[[5,[34,21,29,1,8,12],"0:rightof:1 1:over:2 2:o_auto 3:r_busch_W 4:o_tisch"]],
schule:[[2,[32,6,42,12,37,22,17],"0:over:4 1:o_regal 3:o_teppich 4:o_stuhl 5:r_pflanze_G 6:leftof:0"]],
hotel:[[5,[37,48,2,14,59,47,17,28],"0:leftof:3 1:o_auto 2:o_fernseher 3:o_sessel 4:under:1 6:rightof:1 7:r_regal_E"]],
baeckerei:[[4,[34,25,2,23,12,9],"0:leftof:3 1:od_ofen_pflanze 2:above:5 3:o_stuhl 5:room_L"]],
bauernhof:[[3,[34,4,24,15,9,47,35],"0:room_T 1:enden 2:o_pfuetze 4:drunter:1 5:r_baum_O 6:under:0"]],
weihnachtsmarkt:[[5,[21,6,29,19,45,37,11],"0:same:2 1:top 2:o_schlitten 3:r_schlitten_E 4:bottom 6:links:3"]],
kino:[[0,[4,37,47,31,22,20,7],"1:under:3 2:same:4 3:o_kasse 4:o_pflanze 5:over:4 6:r_sessel_A"]],
museum:[[2,[35,31,16,47,4,27,8],"0:re_5 1:under:5 3:o_pflanze 4:over:6 5:rightof:3 6:r_statue_A"]],
krankenhaus:[[2,[10,35,30,48,15,5,25],"0:r_regal_B 1:wleft:4 3:right 4:room_A 5:above:0 6:rightof:0"]],
supermarkt:[[1,[41,6,10,55,60,16,27,37],"0:o_pflanze 2:o_pfuetze 3:corner 4:same:3 5:links:2 6:room_K 7:r_stuhl_O"]],
burg:[[3,[42,30,48,33,11,61,20,7],"0:over:2 1:o_bett 2:links:7 4:r_stuhl_S 5:rightof:6 6:room_S 7:top"]]};
if(typeof module!=="undefined")module.exports=KAL;
