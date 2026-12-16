// shared.js
const GAME_STATE = {
    character: "Juna",   // "Kandi" atau "Juna", sama persis seperti selectedCharacter
};

function getMcName() {
    return GAME_STATE.character === "Kandi" ? "Kandi" : "Juna";
}
function getPartnerName() {
    return GAME_STATE.character === "Kandi" ? "Juna" : "Kandi";
}

// Isi dengan properti bubble yang dibaca show() di sangga.js.
// Kosongkan dulu kalau belum tahu, nanti kita isi.
const BUBBLE_DEFAULT = {
    x: 110,
    y: 30,
    width: 600,
};

function sayLines(scene, lines, done, extra = {}) {
    scene.dlgCount = (scene.dlgCount || 0) + 1;
    runDialogue(
        scene,
        lines.map((l) => ({
            ...BUBBLE_DEFAULT,
            ...l,
            ...(l.cond !== undefined ? { textColor: COND_COLORS[l.cond] } : {})
        })),
        { idPrefix: scene.scene.key + "_" + scene.dlgCount + "_", onFinish: done, ...extra }
    );
}