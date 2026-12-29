// SUPER ROBOT X1 ULTIMATE EDITION 3.1 • KS4036 • micro:bit V2
// Pin e registri verificati sui programmi Keyestudio e sull'estensione MiniCar.
// Selezione: cifra/e + OK. # arresto, * silenzio. Nessun movimento all'accensione.
// Il ciclo è a stati temporizzati: niente animazioni bloccanti.

const MAX_MODE = 51
const digitCodes = [82,22,25,13,12,24,94,8,28,90]
const digits = ["111101101101111","010110010010111","111001111100111","111001111001111","101101111001001","111100111001111","111100111101111","111001010010010","111101111101111","111101111001111"]
const colors = [0x000000,0xffffff,0x9900ff,0x00bfff,0x00ff50,0xff2020,0xffd600,0xffcc00,0x2050ff,0xff5500,0xff00cc,0x6020ff,0x0055ff,0x00ff80,0xff8000,0xff509e,0xffffff,0x00ee55,0x00aaff,0xff00bb,0x55ffcc,0x44ff00,0x1838a0,0x66aa00,0xffc000,0x33ff00,0x00ddff,0xff79be,0x33cccc,0xb000ff,0x0077cc,0xffd020,0x12d9a8,0xff80ae,0x5666ff,0x7044dd,0x22bb88,0x00aaff,0xff66aa,0x00ccee,0xffdd33,0x5566dd,0x009966,0xb000ff,0xff2222,0x332266,0xeebb11,0x33bbff,0x4466ff,0x7733ff,0xffaa00,0x33ccff]
const themes = [0,440,523,659,587,784,880,698,440,330,523,294,392,740,349,660,523,440,587,494,660,392,262,220,880,784,523,698,660,494,392,784,523,698,440,587,659,440,698,523,784,392,587,660,440,294,784,523,587,659,880,698]
const icons = [IconNames.Asleep,IconNames.Happy,IconNames.Yes,IconNames.Target,IconNames.Heart,IconNames.Chessboard,IconNames.Diamond,IconNames.SmallDiamond,IconNames.Target,IconNames.House,IconNames.EighthNote,IconNames.Ghost,IconNames.Target,IconNames.Yes,IconNames.Surprised,IconNames.Heart,IconNames.Asleep,IconNames.Square,IconNames.Diamond,IconNames.Silly,IconNames.Fabulous,IconNames.Ghost,IconNames.Sword,IconNames.Skull,IconNames.Diamond,IconNames.Yes,IconNames.EighthNote,IconNames.Duck,IconNames.Target,IconNames.Diamond,IconNames.Target,IconNames.Yes,IconNames.Square,IconNames.Heart,IconNames.Chessboard,IconNames.Target,IconNames.Heart,IconNames.EighthNote,IconNames.Duck,IconNames.Target,IconNames.SmallDiamond,IconNames.Square,IconNames.Confused,IconNames.EighthNote,IconNames.Angry,IconNames.Asleep,IconNames.Yes,IconNames.Target,IconNames.Diamond,IconNames.EighthNote,IconNames.Diamond,IconNames.Yes]

let mode = 0
let pending = -1
let digitCount = 0
let pendingAt = 0
let activeAt = 0
let readyAt = 0
let tickTime = 0
let mute = false
let soundUntil = 0
let soundNext = 0
let soundIndex = 0
let soundNotes: number[] = []
let soundLengths: number[] = []
let lastToneAt = 0
let displayCode = -1
let lastLeft = 0
let lastRight = 0
let lastRgbL = -1
let lastRgbR = -1
let distance = 0
let senseAt = 0
let rawDistance = 0
let sonarMisses = 0
let sonarSampleId = 0
let guardSample = -1
let sonarEpoch = 0
let sonarLastValidAt = 0
let diagPage = 0
let diagIR = -1
let followLocked = false
let guardAlert = false
let guardHits = 0
let guardClear = 0
let guardBase = 0
let guardCalCount = 0
let guardCalSum = 0
let guardCalUntil = 0
let reflexState = 0
let reflexAt = 0
let reflexStart = 0
let reflexResult = 0
let petRespondAt = 0
let petLast = 0
let smartZone = -1
let blockedAt = 0
let clearHits = 0
let mazeTurns = 0
let mazeBlocked = 0
let mazeCooldown = 0
let manualDir = 0
let manualUntil = 0
let speedTrim = 0
let lastStatus = -100
let eventUntil = 0
let eventColor = 0
let eventIcon = IconNames.Happy
let step = -1
let lineLast = 0
let lineLostAt = 0
let lineEver = false
let turnUntil = 0
let turnSign = 1
let clapRun = false
let clapArmed = true
let clapAt = 0
let done = false
let finishSeconds = 0
let resultAt = 0
let sequence: number[] = []
let simStage = 0
let simAt = 0
let simPos = 0
let simRound = 1
let simFlash = -1
let gameScore = 0
let gamePressed = false
let randL = 0
let randR = 0

// Driver hardware KS4036. I2C 0x30, motori 1–4, RGB PWM attivo basso.
let tx = pins.createBuffer(2)
function reg(n: number, v: number) {
    tx[0] = n
    tx[1] = Math.max(0, Math.min(255, v))
    pins.i2cWriteBuffer(0x30, tx)
}
function drive(l: number, r: number) {
    l = Math.round(Math.max(-190, Math.min(190,l)))
    r = Math.round(Math.max(-190, Math.min(190,r)))
    if (l != lastLeft) {
        // 3.1: M1 = sinistra, M2 = destra, come nel progetto IR Keyestudio 3.7.1.
        // Il feedback dell'utente conferma che la mappatura 3.0 era invertita.
        // Conservare la polarità avanti/indietro e la mappa dei tasti NEC.
        reg(l < 0 ? 2 : 1, 0)
        reg(l < 0 ? 1 : 2, Math.abs(l))
        lastLeft = l
    }
    if (r != lastRight) {
        reg(r < 0 ? 3 : 4, 0)
        reg(r < 0 ? 4 : 3, Math.abs(r))
        lastRight = r
    }
}
function stopMotor() { drive(0,0) }
function rgb(l: number, r: number) {
    if (l != lastRgbL) {
        reg(9,255-((l >> 16)&255)); reg(10,255-((l >> 8)&255)); reg(5,255-(l&255))
        lastRgbL = l
    }
    if (r != lastRgbR) {
        reg(8,255-((r >> 16)&255)); reg(7,255-((r >> 8)&255)); reg(6,255-(r&255))
        lastRgbR = r
    }
}
function both(c: number) { rgb(c,c) }
function ultra(): number {
    pins.digitalWritePin(DigitalPin.P14,0); control.waitMicros(2)
    pins.digitalWritePin(DigitalPin.P14,1); control.waitMicros(10)
    pins.digitalWritePin(DigitalPin.P14,0)
    // Stesso timeout del driver originale MiniCar (35 ms).
    let us=pins.pulseIn(DigitalPin.P15,PulseValue.High,35000)
    let cm=Math.round(us/58)
    if(cm>=2 && cm<=400) return cm
    return 0
}
function resetSonar() {
    sonarEpoch++
    distance=0; rawDistance=0; sonarMisses=0; sonarLastValidAt=0; senseAt=0
}
function wantSonar(): boolean {
    if(mode==0 || done || pending>=0 || input.runningTime()<readyAt) return false
    if(mode==28) return diagPage==0
    if(mode>=35)return mode==35 || mode==36 || mode==37 || mode==38 || mode==39 || mode==40 || mode==45 || mode==46 || mode==47 || mode==50
    return mode!=18 && mode!=25 && mode!=26 && mode!=31
}
// Il polling avviene in una fibra separata: il ciclo del telecomando non attende
// volontariamente i 35 ms dell'echo. Un risultato vecchio non attraversa un cambio modo.
function sonarPoll() {
    let epoch=sonarEpoch
    let d=ultra()
    if(epoch!=sonarEpoch || !wantSonar()) return
    rawDistance=d
    sonarSampleId++
    if(d==0) {
        sonarMisses++
        // Come il driver originale, conservare un'unica misura precedente.
        if(sonarMisses>=2) distance=0
    } else {
        sonarMisses=0
        distance=d
        sonarLastValidAt=input.runningTime()
    }
}
function sonarValid(): boolean {
    return distance>0 && input.runningTime()-sonarLastValidAt<320
}
function line(): number {
    return pins.digitalReadPin(DigitalPin.P12) | (pins.digitalReadPin(DigitalPin.P13)<<1)
}
function near(cm: number): boolean { return sonarValid() && distance < cm }
function icon(i: IconNames) {
    if (displayCode != i) { displayCode = i; basic.showIcon(i,0) }
}
function arrow(d: number) {
    if (displayCode != 100+d) {
        displayCode = 100+d
        if(d==70) basic.showArrow(ArrowNames.North,0)
        else if(d==21) basic.showArrow(ArrowNames.South,0)
        else if(d==68) basic.showArrow(ArrowNames.West,0)
        else if(d==67) basic.showArrow(ArrowNames.East,0)
    }
}
function showDigit(n: number) {
    n = Math.max(0,Math.min(9,n))
    if (displayCode == 200+n) return
    displayCode = 200+n
    basic.clearScreen()
    for(let y=0;y<5;y++) for(let x=0;x<3;x++) if(digits[n].charAt(y*3+x)=="1") led.plot(x+1,y)
}
function showValue(n: number, t: number) {
    if(n < 10) showDigit(n)
    else showDigit(Math.idiv(t,540)%2==0 ? Math.idiv(n,10)%10 : n%10)
}
// Brevi motivi elettronici originali, gestiti senza pause del controllo.
function silence() {
    soundNotes=[]; soundLengths=[]; soundIndex=0; soundUntil=0; soundNext=0
    music.ringTone(0)
}
function cue(notes: number[], lengths: number[]) {
    silence()
    if(mute) return
    soundNotes=notes; soundLengths=lengths; soundNext=input.runningTime()
}
function soundTick(now: number) {
    if(mute) return
    if(soundIndex < soundNotes.length && now >= soundNext) {
        let duration=soundLengths[soundIndex]
        music.ringTone(soundNotes[soundIndex])
        soundUntil=now+duration
        soundNext=soundUntil+35
        soundIndex++
        lastToneAt=now
    } else if(soundUntil>0 && now>=soundUntil) {
        music.ringTone(0); soundUntil=0; lastToneAt=now
    }
}
function beep(f: number, duration: number) {
    if(!mute && soundIndex>=soundNotes.length && soundUntil==0) cue([f],[duration])
}
function feedback(c: number, i: IconNames, notes: number[]) {
    eventColor=c; eventIcon=i; eventUntil=input.runningTime()+430
    let durations: number[]=[]
    for(let a=0;a<notes.length;a++) durations.push(a==notes.length-1 ? 130 : 75)
    cue(notes,durations)
}
function status(s: number) {
    if(s==lastStatus) return
    lastStatus=s
    if(s==1) feedback(0xff6600,IconNames.Surprised,[660,330])
    else if(s==2) feedback(0x22ff44,IconNames.Happy,[587,784])
    else if(s==3) feedback(0xffbf00,IconNames.Confused,[440,349])
    else if(s==4) feedback(0x00ff88,IconNames.Yes,[523,659,880])
}
function emergency() {
    stopMotor(); mode=0; pending=-1; digitCount=0; manualDir=0; manualUntil=0
    resetSonar(); keyQueue=[]; repeatQueue=[]
    done=false; clapRun=false; readyAt=0; resultAt=0;idleSince=input.runningTime()
    feedback(0xff0000,IconNames.No,[440,220])
    both(0xff0000); icon(IconNames.No)
}
function selectDigit(d: number) {
    // Cominciare una selezione arresta immediatamente qualsiasi attività.
    stopMotor(); mode=0; manualDir=0; done=false; resultAt=0; resetSonar()
    if(pending<0 || digitCount>=2 || input.runningTime()-pendingAt>10000) {pending=d;digitCount=1}
    else { pending=pending*10+d;digitCount++ }
    pendingAt=input.runningTime()
    eventUntil=0
    both(pending<=MAX_MODE ? colors[pending] : 0xff0000)
    if(pending==0) both(0x202020)
    cue([440+50*d],[70])
    showValue(pending,0)
}
function startMode(n: number) {
    stopMotor(); silence(); pending=-1; digitCount=0; manualDir=0; manualUntil=0
    if(n<0 || n>MAX_MODE) {emergency(); feedback(0xff0000,IconNames.No,[220,180,120]); return}
    if(n==0){emergency();return}
    mode=n; activeAt=input.runningTime(); readyAt=activeAt+1350
    lastStatus=-100; eventUntil=0; step=-1; done=false; lineLast=0; lineLostAt=0;lineEver=false
    turnUntil=0; clapRun=false; clapArmed=true;clapAt=0; resultAt=0
    gameScore=0; gamePressed=false; simStage=0; simRound=1;simPos=0;simAt=readyAt
    sequence=[]; sequence.push(randint(0,3));simFlash=-1
    resetSonar()
    diagPage=0; diagIR=-1; followLocked=false;guardAlert=false;guardHits=0;guardClear=0
    guardBase=0;guardCalCount=0;guardCalSum=0;guardCalUntil=readyAt+2500;guardSample=-1
    reflexState=0;reflexAt=readyAt+randint(1600,4200);reflexStart=0;reflexResult=0
    petRespondAt=0;petLast=0;smartZone=-1;blockedAt=0;clearHits=0;mazeTurns=0;mazeBlocked=0;mazeCooldown=0
    both(colors[n]); icon(IconNames.Yes)
    resetUltimate(n)
    let f=themes[n]
    if(n==8) cue([440,660,440,660],[110,110,110,110])
    else if(n==9) cue([660,440,660,440],[110,110,110,110])
    else if(n==5 || n==6) cue([440,440,440,880],[90,90,90,180])
    else if(n==11 || n==23) cue([f*2,f,Math.idiv(f,2)],[140,120,190])
    else if(n==2) cue([220,440,660,880],[80,80,80,130])
    else cue([f,Math.round(f*1.25),Math.round(f*1.5)],[100,100,170])
}
function finishRace() {
    stopMotor(); done=true; finishSeconds=Math.min(99,Math.max(0,Math.idiv(input.runningTime()-readyAt,1000)))
    resultAt=input.runningTime()
    feedback(0x00ff40,IconNames.Yes,[523,659,784,1047])
}
function win() {
    stopMotor();done=true;resultAt=input.runningTime()
    feedback(0x00ff60,IconNames.Heart,[523,659,784,1047])
}

function directionIndex(k: number): number {
    if(k==70) return 0
    if(k==67) return 1
    if(k==21) return 2
    if(k==68) return 3
    return -1
}
function simColor(i: number): number { return [0xff2020,0x2050ff,0x20ff20,0xffca00][i] }
function simTone(i: number): number { return [392,494,587,698][i] }
function simInput(k: number, now: number) {
    let v=directionIndex(k)
    if(v<0 || simStage!=2) return
    if(v!=sequence[simPos]){
        simStage=4;simAt=now+1100;feedback(0xff0000,IconNames.No,[330,220]);return
    }
    simFlash=v;simAt=now+250;simPos++
    cue([simTone(v)],[150])
    if(simPos>=sequence.length){
        if(sequence.length>=8){win();return}
        simStage=3;simAt=now+700;feedback(0x00ff55,IconNames.Yes,[587,880])
    }
}
function command(k: number, repeat: boolean) {
    let now=input.runningTime()
    idleSince=now
    if(k==74){if(!repeat) emergency();return}
    if(k==66 && !repeat) {
        mute=!mute;silence()
        if(!mute) cue([660,880],[80,80])
        eventUntil=now+450;eventColor=mute?0x222222:0x00ffcc;eventIcon=mute?IconNames.No:IconNames.EighthNote
        return
    }
    if(mode==28 && diagPage==4 && !repeat) {
        diagIR=k; cue([500,680],[55,80]);return
    }
    if(ultimateInput(k,repeat,now))return
    if(k==64 && !repeat) {
        if(pending>=0) startMode(pending)
        else if(mode==6 && !done && now>=readyAt) finishRace()
        else emergency()
        return
    }
    let d=digitCodes.indexOf(k)
    if(d>=0){if(!repeat)selectDigit(d);return}
    if(directionIndex(k)<0 || pending>=0 || mode==0 || now<readyAt || done) return
    if(mode==28){
        if(!repeat){
            if(k==67 || k==70) nextDiag(1)
            else if(k==68 || k==21) nextDiag(-1)
        }
        return
    }
    if(mode==31){
        if(!repeat && k==70) {
            if(reflexState==1){
                reflexResult=Math.min(999,now-reflexStart);reflexState=2;gameScore++
                reflexAt=now+2600;feedback(0x00ff44,IconNames.Yes,[587,784,988])
            } else if(reflexState==0){
                reflexState=3;reflexAt=now+1300;feedback(0xff0000,IconNames.No,[220,150])
            }
        }
        return
    }
    if(mode==18){if(!repeat)simInput(k,now);return}
    if(mode==26){
        if(!repeat){
            let i=directionIndex(k);feedback(simColor(i),IconNames.EighthNote,[simTone(i),simTone(i)*2])
        }
        return
    }
    if(mode==25){
        if(!repeat && k==70){
            let phase=Math.idiv(now-readyAt,1700)%3
            if(phase==2 && !gamePressed){gamePressed=true;gameScore++;feedback(0x00ff00,IconNames.Yes,[659,880]);if(gameScore>=5)win()}
            else if(phase!=2)feedback(0xff0000,IconNames.No,[330,180])
        }
        return
    }
    if(mode==1 || mode==2 || mode==16 || mode==24) {
        if(manualDir!=k && !repeat) beep(k==21?350:620,65)
        manualDir=k;manualUntil=now+330
    }
}

// Ricevitore NEC: stessa mappa comandi dell'estensione IR originale.
// I frame ripetuti sono utilizzati solo per mantenere il movimento manuale.
let rxBits=0
let rxN=-1
let rxLeader=0
let rxLast=0
let rxLastAt=0
let keyQueue: number[]=[]
let repeatQueue: boolean[]=[]
function queueKey(k: number, repeat: boolean) {
    if(k==74){keyQueue=[74];repeatQueue=[false];return}
    if(keyQueue.length>0 && keyQueue[0]==74) return
    // Non sovrascrivere una cifra con OK se arrivano ravvicinati.
    if(repeat && keyQueue.length>0 && keyQueue[keyQueue.length-1]==k) return
    if(keyQueue.length<10){keyQueue.push(k);repeatQueue.push(repeat)}
}
pins.setPull(DigitalPin.P16,PinPullMode.PullUp)
pins.onPulsed(DigitalPin.P16,PulseValue.Low,function(){
    let us=pins.pulseDuration()
    if(us>6750 && us<11250) rxLeader=input.runningTime()
})
pins.onPulsed(DigitalPin.P16,PulseValue.High,function(){
    let us=pins.pulseDuration()
    let now=input.runningTime()
    if(us>3300 && us<5800){rxBits=0;rxN=0;return}
    if(us>1687 && us<2812 && rxN<0 && now-rxLastAt<300){
        if(directionIndex(rxLast)>=0) queueKey(rxLast,true)
        rxLastAt=now;return
    }
    if(rxN<0) return
    if(us>300 && us<850) { }
    else if(us>1200 && us<2350) rxBits=rxBits | (1<<rxN)
    else {rxN=-1;return}
    rxN++
    if(rxN==32){
        let addr=rxBits&255;let invAddr=(rxBits>>8)&255
        let cmd=(rxBits>>16)&255;let invCmd=(rxBits>>24)&255
        rxN=-1
        if(addr+invAddr==255 && cmd+invCmd==255){
            let repeat=cmd==rxLast && now-rxLastAt<145
            rxLast=cmd;rxLastAt=now
            if(!repeat || directionIndex(cmd)>=0) queueKey(cmd,repeat)
        }
    }
})
function manual(now: number) {
    if(now>manualUntil){manualDir=0;stopMotor();return}
    let speed=(mode==2?180:115)+speedTrim
    if(mode==24) speed=85
    if(manualDir!=21 && near(mode==2?24:15)){stopMotor();status(1);return}
    if(manualDir==70){
        drive(speed,speed)
    } else if(manualDir==21) drive(-75,-75)
    else if(manualDir==68) drive(Math.idiv(speed,2),speed)
    else if(manualDir==67) drive(speed,Math.idiv(speed,2))
    if(lastStatus==1 && !near(15))status(2)
}
function avoid(now: number, speed: number) {
    if(now<turnUntil){drive(70*turnSign,-70*turnSign);return}
    if(near(17)){
        stopMotor();turnSign=randint(0,1)==0?-1:1;turnUntil=now+350
        status(1);return
    }
    if(lastStatus==1 && !near(20))status(2)
    drive(speed,speed)
}
function track(now: number, speed: number) {
    // Sensori ufficiali: P12 destra, P13 sinistra; nero=1, bianco=0.
    if(near(13)){stopMotor();status(1);return}
    let v=line()
    if(v!=0){
        if(lineLostAt>0 || lastStatus==1)status(2)
        lineLostAt=0;lineEver=true
        if(v==1){drive(105,35);lineLast=1}
        else if(v==2){drive(35,105);lineLast=-1}
        else drive(speed,speed)
    } else {
        if(lineLostAt==0){lineLostAt=now;status(3)}
        let lost=now-lineLostAt
        // Se non ha ancora trovato la pista, non si muove alla cieca.
        // Se l'ha persa, una breve ricerca nella direzione dell'ultima correzione.
        if(lineEver && lineLast!=0 && lost<850)drive(90*lineLast,-90*lineLast)
        else if(lineEver && lineLast==0 && lost<320)drive(80,80)
        else stopMotor()
    }
}
function lightFollow() {
    let l=pins.analogReadPin(AnalogPin.P1)
    let r=pins.analogReadPin(AnalogPin.P0)
    if(near(13)){stopMotor();status(1);return}
    if(l>650 && r>650){drive(95,95);status(4)}
    else if(l>650 && r<=650)drive(-65,75)
    else if(r>650 && l<=650)drive(75,-65)
    else {stopMotor();lastStatus=0}
}
function dance(now: number, show: boolean) {
    let t=now-readyAt
    let n=Math.idiv(t,420)
    const melody=[523,659,587,784,440,659,698,880,587,740,523,659,392,587,784,1047]
    if(n!=step){
        step=n
        cue([melody[n%melody.length]],[170])
    }
    if(near(15)){stopMotor();status(1);return}
    if(n%4==0)drive(70,-70)
    else if(n%4==1)drive(-70,70)
    else if(n%4==2 && show)drive(80,80)
    else stopMotor()
    if(t>30000)win()
}
function simTick(now: number) {
    stopMotor()
    if(simStage==0 && now>=simAt){
        if(simPos>=sequence.length){simStage=2;simPos=0;simFlash=-1;icon(IconNames.Yes);both(0x000000)}
        else {simFlash=sequence[simPos];cue([simTone(simFlash)],[180]);simStage=1;simAt=now+320}
    } else if(simStage==1 && now>=simAt) {
        simFlash=-1;simPos++;simStage=0;simAt=now+210
    } else if(simStage==2 && now>=simAt)simFlash=-1
    else if(simStage==3 && now>=simAt) {
        sequence.push(randint(0,3));simPos=0;simFlash=-1;simStage=0;simAt=now+250
    } else if(simStage==4 && now>=simAt) {
        sequence=[randint(0,3)];simPos=0;simFlash=-1;simStage=0;simAt=now+250
    }
    if(simFlash>=0){both(simColor(simFlash));showDigit(simFlash+1)}
    else if(now>=eventUntil){both(0);icon(simStage==2?IconNames.Yes:IconNames.Diamond)}
}
// 28: diagnostica visiva, sempre fermo. B sulla scheda cambia pagina.
function nextDiag(delta: number) {
    diagPage=(diagPage+delta+5)%5;diagIR=-1;resetSonar()
    stopMotor();feedback(0x33cccc,IconNames.Yes,[440+diagPage*80,740])
    displayCode=-1
}
function diagNumber(n: number, t: number) {
    n=Math.max(0,Math.min(999,n))
    if(n<100)showValue(n,t)
    else {
        let p=Math.idiv(t,650)%3
        showDigit(p==0?Math.idiv(n,100):p==1?Math.idiv(n,10)%10:n%10)
    }
}
function diagTick(now: number) {
    stopMotor()
    let t=now-readyAt
    if(diagPage==0){
        if(rawDistance>0){diagNumber(rawDistance,t);both(rawDistance<20?0xff0000:rawDistance<45?0xffaa00:0x00ff40)}
        else {icon(IconNames.No);both(0x0022aa)}
    } else if(diagPage==1){
        let v=line();showDigit(v)
        rgb((v&2)!=0?0x00ff00:0x0000ff,(v&1)!=0?0x00ff00:0x0000ff)
    } else if(diagPage==2){
        let l=pins.analogReadPin(AnalogPin.P1);let r=pins.analogReadPin(AnalogPin.P0)
        if(Math.idiv(t,1100)%2==0){diagNumber(Math.min(999,l),t);rgb(0xffcc00,0)}
        else {diagNumber(Math.min(999,r),t);rgb(0,0xffcc00)}
    } else if(diagPage==3){
        let volume=input.soundLevel()
        diagNumber(volume,t);both(volume>150?0xff5500:0x00aa55)
    } else {
        if(diagIR<0){icon(IconNames.Target);both(0x00ffff)}
        else {diagNumber(diagIR,t);both(0xffcc00)}
    }
}
// 4: segue un bersaglio frontale entro 65 cm. Non arretra alla cieca.
function followSmart(now: number) {
    if(!sonarValid() || distance>68){
        stopMotor()
        if(followLocked){followLocked=false;feedback(0x00bfff,IconNames.Confused,[440,349])}
        return
    }
    if(!followLocked){followLocked=true;feedback(0x00ff55,IconNames.Happy,[587,784])}
    if(distance<=14){stopMotor();status(1)}
    else if(distance<=19){stopMotor();if(lastStatus!=4)status(4)}
    else {
        let speed=Math.max(95,Math.min(140,90+(distance-19)*2))
        drive(speed,speed)
        if(lastStatus==1)lastStatus=0
    }
}
// 12: sentinella classica, allarme stabile; soglia più generosa e isteresi.
function guardTick(now: number, adaptive: boolean) {
    stopMotor()
    if(adaptive && now<guardCalUntil){
        // Una misura per ogni nuovo ping valido, non una per tick.
        if(rawDistance>0 && sonarSampleId!=guardSample){
            guardSample=sonarSampleId;guardCalSum+=rawDistance;guardCalCount++
        }
        return
    }
    if(adaptive && guardBase==0 && guardCalCount>0)guardBase=Math.idiv(guardCalSum,guardCalCount)
    if(guardSample==sonarSampleId){if(guardAlert)beep(Math.idiv(now,350)%2==0?880:440,120);return}
    guardSample=sonarSampleId
    let alert=sonarValid() && (adaptive ? (distance<55 && (guardBase==0 || guardBase-distance>=12 || distance<18)) : distance<45)
    let clear=!sonarValid() || (adaptive ? !alert && distance>20 : distance>53)
    if(alert){guardHits++;guardClear=0}
    else if(clear){guardHits=0;guardClear++}
    else {guardHits=0;guardClear=0}
    if(!guardAlert && guardHits>=2){
        guardAlert=true;feedback(0xff0000,IconNames.Angry,[880,440,880])
    }
    if(guardAlert && guardClear>=5){guardAlert=false;feedback(0x00ff44,IconNames.Yes,[392,587])}
    if(guardAlert)beep(Math.idiv(now,350)%2==0?880:440,120)
}
function guardVisual(now: number) {
    if(mode==30 && now<guardCalUntil){both(0x884400);icon(IconNames.Target);return}
    if(guardAlert){rgb(Math.idiv(now,250)%2==0?0xff0000:0x0000ff,Math.idiv(now,250)%2==0?0x0000ff:0xff0000);icon(IconNames.Angry)}
    else {both(Math.idiv(now,600)%2==0?0x0055ff:0x001530);icon(sonarValid()?IconNames.Target:IconNames.Confused)}
}
// 29: mano a tre distanze; strumento interattivo senza movimento.
function magicTick(now: number) {
    stopMotor()
    let z=-1
    if(sonarValid()){
        if(distance<13)z=0
        else if(distance<27)z=1
        else if(distance<48)z=2
    }
    if(z!=smartZone){
        smartZone=z
        if(z>=0){
            let cc=[0xff0066,0x00ddff,0x9933ff][z]
            let f=[880,587,392][z]
            feedback(cc,IconNames.Diamond,[f,Math.round(f*1.25)])
        }
    }
}
function reflexTick(now: number) {
    stopMotor()
    if(reflexState==0 && now>=reflexAt){
        reflexState=1;reflexStart=now
        cue([880],[95])
    } else if(reflexState==1 && now-reflexStart>2200){
        reflexState=3;reflexAt=now+1200;feedback(0xff8800,IconNames.Sad,[330,220])
    } else if((reflexState==2 || reflexState==3) && now>=reflexAt){
        if(gameScore>=5){win();return}
        reflexState=0;reflexAt=now+randint(1200,4000)
    }
}
// 32: un corriere segue la pista e attende che l'ostacolo venga tolto.
function courierTick(now: number) {
    if(near(24)){
        stopMotor();clearHits=0
        if(blockedAt==0){blockedAt=now;feedback(0xff8800,IconNames.No,[660,330,660])}
        return
    }
    if(blockedAt>0){
        stopMotor()
        if(sonarValid() && distance>29)clearHits++
        else if(rawDistance==0 && sonarMisses>=2)clearHits++ 
        else clearHits=0
        if(clearHits>=12){blockedAt=0;clearHits=0;feedback(0x00ff44,IconNames.Yes,[440,660,880])}
        return
    }
    track(now,95)
}
// 33: animaletto 2.0: mano, microfono e tocco sul logo V2.
function petTick(now: number) {
    stopMotor()
    if(now<petRespondAt)return
    if(near(25)){
        if(petLast!=1){petLast=1;petRespondAt=now+1300;feedback(0xff77c5,IconNames.Heart,[659,880,988])}
    } else {
        if(petLast==1)petLast=0
        if(soundUntil==0 && soundIndex>=soundNotes.length && now-lastToneAt>400 && input.soundLevel()>160){
            petLast=2;petRespondAt=now+1500;feedback(0xffcc00,IconNames.Surprised,[440,740,587])
        }
    }
}
// 34: esplorazione reattiva senza mappatura o odometria.
function mazeTick(now: number) {
    if(now-readyAt>45000){win();return}
    if(now<turnUntil){drive(95*turnSign,-95*turnSign);return}
    if(now<mazeCooldown){stopMotor();return}
    if(near(23)){
        stopMotor()
        mazeTurns++
        turnSign=mazeTurns%2==0?-1:1
        // Se resta bloccato, ampliare la rotazione in modo limitato.
        mazeBlocked++
        turnUntil=now+Math.min(850,320+mazeBlocked*100)
        mazeCooldown=turnUntil+180
        feedback(0xffbb00,IconNames.Target,[587,349])
        return
    }
    mazeBlocked=0;drive(100,100)
}
// --- ULTIMATE 3.0 --- Stato dei giochi e delle interazioni 35–50.
// Stato volatile: niente scritture flash ripetute; progressi conservati nella sessione attiva.
let route: number[]=[]
let routeState=0
let routePos=0
let routeAt=0
let routeMoveUntil=0
let routeKey=0
let signalCount=0
let signalLast=0
let waveNear=false
let actionId=0
let actionAt=0
let actionUntil=0
let micBase=55
let micGate=true
let micLast=0
let micInitAt=0
let lightBase=0
let lightSum=0
let lightN=0
let lightCalUntil=0
let flashGate=true
let lightIsHigh=false
let lightRearmAt=0
let petFood=80
let petJoy=80
let petEnergy=85
let petSleep=false
let petTickAt=0
let petShowUntil=0
let petStat=0
let petNear=false
let petLastInteraction=0
let radarState=0
let radarAt=0
let radarLeft=0
let radarRight=0
let radarChoice=0
let radarScans=0
let secret: number[]=[]
let answer: number[]=[]
let safeAttempts=0
let safeExact=0
let safePartial=0
let safeState=0
let safeAt=0
let quizA=0
let quizB=0
let quizOp=0
let quizExpected=0
let quizScore=0
let quizRound=0
let quizState=0
let quizAt=0
let rhythm: number[]=[]
let rhythmLast=0
let rhythmState=0
let rhythmIndex=0
let rhythmAt=0
let accelX=0
let accelY=0
let accelZ=0
let accelArmed=false
let accelHits=0
let accelLineBase=0
let accelLineHits=0
let shadowFoundAt=0
let shadowStart=0
let olStage=0
let olState=0
let olScore=0
let olAt=0
let olPos=0
let olSeq: number[]=[]
let olStable=0
let olColor=-1
let precisionTarget=0
let precisionRound=0
let precisionScore=0
let precisionState=0
let precisionAt=0
let precisionError=0
let tiltGoal=0
let tiltRound=0
let tiltScore=0
let tiltAt=0
let tiltStable=0
let tiltState=0
let tiltBaseX=0
let tiltBaseY=0
let tiltCalAt=0
let morseLetter=0
let morseEntry=0
let morseCount=0
let morseRound=0
let morseScore=0
let morseState=0
let morseAt=0
let escapeStage=0
let escapeAt=0
let escapeStable=0
let escapeCode: number[]=[]
let escapeInput: number[]=[]
let idleSince=0
let soundVolume=110
// 51: tabelline 1–10, seleziona singola tabellina oppure tutte.
let tablePhase=0
let tableChoice: number[]=[]
let tableAnswer: number[]=[]
let tableOrder: number[]=[]
let tableSelected=0
let tableRound=0
let tableScore=0
let tableA=0
let tableB=0
let tableExpected=0
let tableAt=0
let tableEntryAt=0
let tableCorrect=false

const directions=[70,67,21,68]
const morseNames=["E","T","A","N","I","M","S","O"]
// dot=0, dash=1; per preservare gli zeri iniziali si memorizza la lunghezza.
const morseBits=[0,1,1,2,0,3,0,7]
const morseLen=[1,1,2,2,2,2,3,3]
const morseGlyphs=["1111110000111101000011111", "1111100100001000010000100", "0111010001111111000110001", "1000111001101011001110001", "1111100100001000010011111", "1000111011101011000110001", "0111110000011100000111110", "0111010001100011000101110"]
const signPatterns=["0000000100011100010000000","0000000000011100000000000","1000101010001000101010001","0000000000000000000000100"]

function drawPattern(pattern: string, id: number) {
    if(displayCode==id)return
    displayCode=id;basic.clearScreen()
    for(let i=0;i<25;i++)if(pattern.charAt(i)=="1")led.plot(i%5,Math.idiv(i,5))
}
function blinkCount(n: number) {showDigit(Math.max(0,Math.min(9,n)))}
function scoreFeedback(ok: boolean) {
    if(ok)feedback(0x20ff66,IconNames.Yes,[523,659,880])
    else feedback(0xff4020,IconNames.No,[440,262])
}
function resetUltimate(n: number) {
    route=[];routeState=0;routePos=0;routeAt=0;routeMoveUntil=0;routeKey=0
    signalCount=0;signalLast=0;waveNear=false;actionId=0;actionAt=0;actionUntil=0
    micBase=55;micGate=true;micLast=0;micInitAt=readyAt+650
    lightBase=0;lightSum=0;lightN=0;lightCalUntil=readyAt+1600;flashGate=true;lightIsHigh=false;lightRearmAt=0
    petFood=80;petJoy=80;petEnergy=85;petSleep=false;petTickAt=readyAt;petShowUntil=0;petStat=0;petNear=false;petLastInteraction=readyAt
    radarState=0;radarAt=readyAt+300;radarLeft=0;radarRight=0;radarChoice=0;radarScans=0
    secret=[]; answer=[];safeAttempts=0;safeExact=0;safePartial=0;safeState=0;safeAt=0
    if(n==41){
        // Tre cifre diverse, da 1 a 4: 24 possibili combinazioni.
        for(let i=0;i<3;i++){
            let d=randint(1,4)
            while(secret.indexOf(d)>=0)d=d%4+1
            secret.push(d)
        }
    }
    quizScore=0;quizRound=0;quizState=0;quizAt=readyAt; if(n==42)nextQuiz(readyAt)
    rhythm=[];rhythmLast=0;rhythmState=0;rhythmIndex=0;rhythmAt=0
    accelArmed=false;accelHits=0;accelLineHits=0
    shadowStart=0;shadowFoundAt=0
    olStage=0;olState=0;olScore=0;olAt=readyAt+randint(1200,2800);olPos=0;olSeq=[];olStable=0;olColor=-1
    precisionRound=0;precisionScore=0;precisionState=0;precisionAt=0;precisionError=0;precisionTarget=randint(15,35)
    tiltGoal=randint(0,3);tiltRound=0;tiltScore=0;tiltAt=readyAt+8600;tiltStable=0;tiltState=0;tiltCalAt=readyAt+600
    morseLetter=randint(0,7);morseEntry=0;morseCount=0;morseRound=0;morseScore=0;morseState=0;morseAt=readyAt
    escapeStage=0;escapeAt=0;escapeStable=0;escapeCode=[];escapeInput=[]
    for(let i=0;i<3;i++)escapeCode.push(randint(1,4))
    if(n==51)tableMenu(readyAt)
}
// Microfono: fronte di salita, isteresi, protezione contro l'autoascolto del robot.
function heardClap(now: number): boolean {
    if(soundUntil>0 || soundIndex<soundNotes.length || now-lastToneAt<240)return false
    let level=input.soundLevel()
    if(now<micInitAt){micBase=Math.idiv(micBase*7+level,8);return false}
    let th=Math.min(205,Math.max(105,micBase+55))
    if(level<th-25){micGate=true;micBase=Math.idiv(micBase*15+level,16)}
    if(level>=th && micGate && now-micLast>=170){
        micGate=false;micLast=now;return true
    }
    return false
}
// Lampi: calibra la luce ambientale a fari spenti; conta i fronti, non il fascio permanente.
function detectedFlash(now: number): boolean {
    if(now<lightRearmAt)return false
    let light=Math.idiv(pins.analogReadPin(AnalogPin.P1)+pins.analogReadPin(AnalogPin.P0),2)
    if(now<lightCalUntil){lightSum+=light;lightN++;lightBase=Math.idiv(lightSum,Math.max(1,lightN));return false}
    let th=Math.min(1000,Math.max(lightBase+90,Math.round(lightBase*1.22)))
    if(light<th-45){
        flashGate=true;lightIsHigh=false
        lightBase=Math.idiv(lightBase*31+light,32)
    }
    if(light>=th && flashGate){flashGate=false;lightIsHigh=true;return true}
    return false
}
function actionStart(count: number, now: number) {
    actionId=Math.max(1,Math.min(3,count))
    actionAt=now;actionUntil=now+(actionId==1?650:actionId==2?700:2400)
    signalCount=0;signalLast=0;waveNear=false
    let f=[0,523,659,784][actionId]
    feedback([0,0x33ff55,0x3399ff,0xd200ff][actionId],actionId==1?IconNames.Heart:actionId==2?IconNames.Target:IconNames.EighthNote,[f,Math.round(f*1.3),f])
}
function actionTick(now: number): boolean {
    if(actionId==0)return false
    if(now>=actionUntil){
        actionId=0;stopMotor();signalCount=0;signalLast=0
        if(mode==40){both(0);lightRearmAt=now+350;flashGate=true}
        return true
    }
    if(actionId==1){stopMotor();return true} // saluto: resta fermo
    if(near(20)){stopMotor();return true}
    if(actionId==2)drive(90,-90)
    else {
        let phase=Math.idiv(now-actionAt,350)%4
        if(phase==0)drive(85,-85)
        else if(phase==2)drive(-85,85)
        else stopMotor()
    }
    return true
}
function signalsTick(now: number, kind: number) {
    if(actionTick(now))return
    stopMotor()
    if(kind==36){
        // Il gesto è mano vicina e poi lontana: niente auto-ripetizione di mano ferma.
        if(near(19))waveNear=true
        else if(waveNear && (!sonarValid() || distance>28)){
            waveNear=false;signalCount=Math.min(3,signalCount+1);signalLast=now
        }
    } else if(kind==37){
        if(heardClap(now)){signalCount=Math.min(3,signalCount+1);signalLast=now}
    } else if(detectedFlash(now)){signalCount=Math.min(3,signalCount+1);signalLast=now}
    if(signalCount>0 && now-signalLast>1050)actionStart(signalCount,now)
}
function signalVisual(now: number) {
    if(actionId>0){
        let t=Math.idiv(now-actionAt,200)%3
        if(actionId==3)rgb([0xff0055,0x33ff44,0x2255ff][t],[0x33ff44,0x2255ff,0xff0055][t])
        else both(actionId==1?0x33ff44:0x2255ff)
        icon(actionId==1?IconNames.Heart:actionId==2?IconNames.Target:IconNames.EighthNote)
    } else {
        // Nel modo torcia i fari restano spenti durante l'ascolto.
        both(mode==40?0:signalCount>0?0x00bbaa:0x151040)
        if(mode==40 && now<lightCalUntil)icon(IconNames.Asleep)
        else if(signalCount>0)blinkCount(signalCount)
        else icon(mode==36?IconNames.Heart:mode==37?IconNames.EighthNote:IconNames.SmallDiamond)
    }
}

// 35 — registra una sequenza senza muovere il robot, poi la esegue a passi.
function teachInput(k: number, now: number) {
    if(k==82){route=[];routeState=0;routePos=0;stopMotor();feedback(0xffaa00,IconNames.No,[330,220]);return}
    if(k==90 && routeState!=1){if(route.length>0)route.pop();beep(330,80);return}
    if(k==64){
        if(route.length==0){feedback(0xff6600,IconNames.Confused,[440,330]);return}
        if(routeState==1){stopMotor();routeState=0;routePos=0;feedback(0xffaa00,IconNames.No,[440,220]);return}
        routeState=1;routePos=0;routeAt=now+450;routeMoveUntil=0;routeKey=0
        feedback(0x22ff55,IconNames.Yes,[440,660,880]);return
    }
    let i=directionIndex(k)
    if(i>=0 && routeState!=1){
        if(routeState==2)routeState=0
        if(route.length<20){route.push(k);beep(simTone(i),75);arrow(k)}
        else feedback(0xff7700,IconNames.No,[330,220])
    }
}
function teachTick(now: number) {
    if(routeState!=1){stopMotor();return}
    if(routeMoveUntil>now){
        if(routeKey==70 && near(22)){stopMotor();routeState=2;feedback(0xff6600,IconNames.Surprised,[660,330]);return}
        if(routeKey==70)drive(100,100)
        else if(routeKey==21)drive(-85,-85)
        else if(routeKey==68)drive(-90,90)
        else if(routeKey==67)drive(90,-90)
        return
    }
    stopMotor()
    if(now<routeAt)return
    if(routePos>=route.length){routeState=2;feedback(0x00ff55,IconNames.Yes,[523,659,784]);return}
    routeKey=route[routePos];routePos++
    routeMoveUntil=now+(routeKey==70?500:routeKey==21?320:330)
    routeAt=routeMoveUntil+160
    beep(simTone(directionIndex(routeKey)),90)
}
// 38 — pet con tre bisogni e stati emotivi.
function petCare(action: number, now: number) {
    petLastInteraction=now
    petStat=action
    if(action!=2)petSleep=false
    if(action==0){petFood=Math.min(100,petFood+26);feedback(0xffac20,IconNames.Happy,[440,587,698])}
    else if(action==1){petJoy=Math.min(100,petJoy+23);petEnergy=Math.max(0,petEnergy-8);feedback(0xff48a8,IconNames.Heart,[659,880,988])}
    else if(action==2){petSleep=!petSleep;feedback(0x7355ff,petSleep?IconNames.Asleep:IconNames.Happy,[392,523,392])}
    else {petJoy=Math.min(100,petJoy+30);petEnergy=Math.max(0,petEnergy-13);feedback(0x00ccff,IconNames.Fabulous,[523,784,1047])}
    petShowUntil=now+1600
}
function tamagotchiTick(now: number) {
    stopMotor()
    if(!petSleep && now-petLastInteraction>40000 && petEnergy<70){
        petSleep=true;feedback(0x4422aa,IconNames.Asleep,[523,392,262])
    }
    if(now-petTickAt>=6500){
        petTickAt=now
        petFood=Math.max(0,petFood-3)
        if(petSleep)petEnergy=Math.min(100,petEnergy+12)
        else {petEnergy=Math.max(0,petEnergy-3);petJoy=Math.max(0,petJoy-2)}
        if(petSleep && petEnergy>=100){petSleep=false;feedback(0x66ccff,IconNames.Happy,[392,587,784])}
    }
    if(near(22) && !petNear && now>petShowUntil){
        petNear=true;petLastInteraction=now;petJoy=Math.min(100,petJoy+7);feedback(0xff66aa,IconNames.Heart,[587,784])
    } else if(!near(28))petNear=false
    if(!petSleep && now>petShowUntil && heardClap(now)){
        petLastInteraction=now;petJoy=Math.min(100,petJoy+3);feedback(0xffcc00,IconNames.Surprised,[349,587])
    }
}
function petVisual(now: number) {
    if(now<petShowUntil){
        let v=petStat==0?petFood:petStat==2?petEnergy:petJoy
        diagNumber(v,now)
        both(petStat==0?0xffaa22:petStat==2?0x8055ff:0xff55aa);return
    }
    if(petSleep){both(0x140030);icon(IconNames.Asleep)}
    else if(petFood<25){both(0xff5522);icon(IconNames.Sad)}
    else if(petEnergy<25){both(0x301050);icon(IconNames.Asleep)}
    else if(petJoy<25){both(0x2244ff);icon(IconNames.Sad)}
    else {both(Math.idiv(now,800)%2==0?0xff6699:0x502030);icon(petJoy>90?IconNames.Heart:IconNames.Happy)}
}
// 39 — scansioni temporizzate, sosta per misure valide, nessuna odometria.
function radarTick(now: number) {
    if(now-readyAt>60000){win();return}
    if(radarState==0){
        stopMotor()
        if(now>=radarAt){radarState=1;radarAt=now+360;beep(440,80)}
    } else if(radarState==1){
        if(now<radarAt)drive(-95,95)
        else{stopMotor();radarState=2;radarAt=now+320}
    } else if(radarState==2){
        stopMotor()
        if(now>=radarAt){radarLeft=sonarValid()?distance:0;radarState=3;radarAt=now+720;beep(587,80)}
    } else if(radarState==3){
        if(now<radarAt)drive(95,-95)
        else {stopMotor();radarState=4;radarAt=now+320}
    } else if(radarState==4){
        stopMotor()
        if(now>=radarAt){
            radarRight=sonarValid()?distance:0;radarScans++
            // 0 = sconosciuto. Preferire una distanza libera effettivamente misurata.
            if(radarLeft>25 && (radarRight<=25 || radarLeft>radarRight+6))radarChoice=-1
            else if(radarRight>25)radarChoice=1
            else if(radarLeft==0 && radarRight==0)radarChoice=radarScans%2==0?-1:1
            else if(radarLeft==0)radarChoice=-1
            else if(radarRight==0)radarChoice=1
            else radarChoice=radarLeft>=radarRight?-1:1
            radarState=5;radarAt=now+(radarChoice<0?720:0)
            feedback(0x00ccff,IconNames.Target,[587,784])
        }
    } else if(radarState==5){
        if(now<radarAt)drive(-95,95)
        else {stopMotor();radarState=6;radarAt=now+250}
    } else if(radarState==6){
        stopMotor()
        if(now>=radarAt){radarState=7;radarAt=now+850}
    } else {
        if(near(23) || now>=radarAt){
            stopMotor();radarState=0;radarAt=now+280
        }else drive(95,95)
    }
}
function radarVisual(now: number){
    if(radarState==1 || radarState==2){rgb(0x00ccff,0);arrow(68)}
    else if(radarState==3 || radarState==4){rgb(0,0x00ccff);arrow(67)}
    else if(radarState==7){both(0x22ff44);arrow(70)}
    else {both(0x0044cc);icon(IconNames.Target)}
}
// 41 — Mastermind: 3 cifre distinte da 1 a 4, feedback posizione/altrove.
function safeInput(k: number, now: number){
    if(safeState==2)return
    let d=digitCodes.indexOf(k)
    if(safeState==1){if(k==64){safeState=0;answer=[];beep(660,65)}return}
    if(k==82 || k==68){answer=[];beep(330,70);return}
    if(d>=1 && d<=4){
        if(answer.length<3 && answer.indexOf(d)<0){answer.push(d);beep(440+d*80,65)}
        else feedback(0xff8800,IconNames.No,[330,220])
        return
    }
    if(k!=64)return
    if(answer.length!=3){feedback(0xff8800,IconNames.Confused,[440,330]);return}
    safeAttempts++;safeExact=0;safePartial=0
    for(let i=0;i<3;i++){
        if(answer[i]==secret[i])safeExact++
        else if(secret.indexOf(answer[i])>=0)safePartial++
    }
    if(safeExact==3){win();return}
    safeState=safeAttempts>=8?2:1;safeAt=now
    cue([440+safeExact*110,330+safePartial*110],[130,130])
}
function safeVisual(now: number){
    if(safeState==2){both(0xff3300);showDigit(secret[Math.idiv(now-safeAt,700)%3]);return}
    if(safeState==1){
        if(Math.idiv(now-safeAt,900)%2==0){both(0x22cc44);showDigit(safeExact)}
        else {both(0xffbb00);showDigit(safePartial)}
        return
    }
    both(0x3344ff)
    if(answer.length>0)showDigit(answer[Math.idiv(now,650)%answer.length])
    else icon(IconNames.Square)
}
// 42 — quiz di aritmetica adattivo. 10 domande, punteggio finale.
function nextQuiz(now: number){
    quizA=randint(1,quizScore>=4?9:5);quizB=randint(1,quizScore>=4?9:5)
    quizOp=quizScore>=6?randint(0,2):randint(0,1)
    if(quizOp==1 && quizB>quizA){let a=quizA;quizA=quizB;quizB=a}
    quizExpected=quizOp==0?quizA+quizB:quizOp==1?quizA-quizB:quizA*quizB
    answer=[];quizState=0;quizAt=now
}
function answerValue(a: number[]): number {
    let v=0
    for(let i=0;i<a.length;i++)v=v*10+a[i]
    return v
}
function quizInput(k: number, now: number) {
    if(quizState!=0)return
    let d=digitCodes.indexOf(k)
    if(k==68){answer=[];beep(330,65);return}
    if(d>=0){if(answer.length<2){answer.push(d);beep(440+d*35,65)}return}
    if(k!=64)return
    if(answer.length==0){feedback(0xff8800,IconNames.Confused,[440,330]);return}
    quizRound++
    if(answerValue(answer)==quizExpected){quizScore++;scoreFeedback(true)}
    else scoreFeedback(false)
    quizState=1;quizAt=now+2100
}
function quizTick(now: number){
    stopMotor()
    if(quizState==1 && now>=quizAt){if(quizRound>=10){win();return}nextQuiz(now)}
}
function quizVisual(now: number){
    if(quizState==1){both(0x00aaff);showValue(quizExpected,now);return}
    both(0x0044aa)
    if(answer.length>0){showValue(answerValue(answer),now);return}
    let phase=Math.idiv(now-quizAt,720)%4
    if(phase==0)showDigit(quizA)
    else if(phase==1)drawPattern(signPatterns[quizOp],400+quizOp)
    else if(phase==2)showDigit(quizB)
    else icon(IconNames.Confused)
}
// 43 — registra intervalli temporali dei battiti e li restituisce con luci/note.
function rhythmTick(now: number){
    stopMotor()
    if(rhythmState==0){
        if(heardClap(now)){
            if(rhythm.length==0)rhythm.push(0)
            else if(rhythm.length<8)rhythm.push(Math.max(170,Math.min(1500,now-rhythmLast)))
            rhythmLast=now
        }
        if(rhythm.length>0 && (now-rhythmLast>1400 || rhythm.length>=8)){
            rhythmState=1;rhythmIndex=0;rhythmAt=now+350
        }
    }else if(rhythmState==1 && now>=rhythmAt){
        cue([440+rhythmIndex%4*120],[100])
        rhythmIndex++
        if(rhythmIndex>=rhythm.length){rhythmState=2;rhythmAt=now+1000}
        else rhythmAt=now+rhythm[rhythmIndex]
    }else if(rhythmState==2 && now>=rhythmAt){
        rhythm=[];rhythmState=0;rhythmLast=0;micInitAt=now+250
    }
}
function rhythmVisual(now: number){
    if(rhythmState==0){both(0x180930);blinkCount(rhythm.length)}
    else {both(soundUntil>0?simColor(rhythmIndex%4):0x080018);icon(IconNames.EighthNote)}
}
// 44 — antifurto: rilevazione accelerazione/tilt rispetto a posizione di armamento.
function antiTheftTick(now: number){
    stopMotor()
    let x=input.acceleration(Dimension.X),y=input.acceleration(Dimension.Y),z=input.acceleration(Dimension.Z)
    if(!accelArmed){
        accelX=x;accelY=y;accelZ=z;accelArmed=true;accelHits=0
        accelLineBase=line();accelLineHits=0;guardAlert=false;return
    }
    let delta=Math.abs(x-accelX)+Math.abs(y-accelY)+Math.abs(z-accelZ)
    if(delta>400)accelHits++
    else accelHits=0
    if(line()!=accelLineBase)accelLineHits++
    else accelLineHits=0
    if((accelHits>=3 || accelLineHits>=12) && !guardAlert){guardAlert=true;feedback(0xff0000,IconNames.Angry,[880,440,880])}
    if(guardAlert)beep(Math.idiv(now,300)%2==0?880:440,130)
}
// 45 — cerca un'ombra rispetto alla luminosità iniziale.
function shadowTick(now: number){
    if(now-readyAt>35000){stopMotor();win();return}
    let l=pins.analogReadPin(AnalogPin.P1),r=pins.analogReadPin(AnalogPin.P0)
    let avg=Math.idiv(l+r,2)
    if(now<readyAt+1000){stopMotor();if(now>readyAt+250)shadowStart=Math.max(shadowStart,avg);return}
    let limit=Math.max(100,Math.round(shadowStart*0.62))
    if(avg<limit){
        stopMotor()
        if(shadowFoundAt==0){shadowFoundAt=now;feedback(0x6622aa,IconNames.Happy,[392,523,659])}
        if(now-shadowFoundAt>1000)win()
        return
    }
    shadowFoundAt=0
    if(near(18)){stopMotor();status(1);return}
    if(l+65<r)drive(35,90)
    else if(r+65<l)drive(90,35)
    else drive(85,85)
}
// 46 — quattro prove, punteggio 0–4. Tutti i giochi si svolgono a motori fermi.
function olympicNext(ok: boolean,now: number){
    if(ok)olScore++
    scoreFeedback(ok);olState=9;olAt=now+1200;olColor=-1
}
function olympicInput(k: number,now: number){
    if(olStage==0 && k==70){
        if(olState==1)olympicNext(true,now)
        else if(olState==0)olympicNext(false,now)
    }else if(olStage==1 && olState==2 && directionIndex(k)>=0){
        if(directionIndex(k)!=olSeq[olPos])olympicNext(false,now)
        else {olPos++;beep(simTone(directionIndex(k)),70);if(olPos>=3)olympicNext(true,now)}
    }
}
function olympicTick(now: number){
    stopMotor()
    if(olState==9){
        if(now<olAt)return
        olStage++;olPos=0;olColor=-1;olStable=0
        if(olStage>=4){win();return}
        olState=0
        if(olStage==1){
            olSeq=[];for(let i=0;i<3;i++)olSeq.push(randint(0,3))
            olAt=now+450
        }else if(olStage==2)olAt=now+9000
        else {olAt=now+6500;micInitAt=now+450}
        return
    }
    if(olStage==0){
        if(olState==0 && now>=olAt){olState=1;olAt=now+1800;cue([880],[95])}
        else if(olState==1 && now>=olAt)olympicNext(false,now)
    }else if(olStage==1){
        if(olState==0 && now>=olAt){
            if(olPos>=3){olState=2;olPos=0;olAt=now+8500;olColor=-1}
            else {olColor=olSeq[olPos];cue([simTone(olColor)],[140]);olState=1;olAt=now+400}
        }else if(olState==1 && now>=olAt){olColor=-1;olPos++;olState=0;olAt=now+200}
        else if(olState==2 && now>=olAt)olympicNext(false,now)
    }else if(olStage==2){
        if(sonarValid() && distance>=20 && distance<=28){
            if(olStable==0)olStable=now
            if(now-olStable>=650)olympicNext(true,now)
        }else olStable=0
        if(now>=olAt && olState!=9)olympicNext(false,now)
    }else if(olStage==3){
        if(heardClap(now))olympicNext(true,now)
        else if(now>=olAt)olympicNext(false,now)
    }
}
function olympicVisual(now: number){
    if(olStage==0){both(olState==1?0x00ff00:0xff0000);icon(olState==1?IconNames.Yes:IconNames.No)}
    else if(olStage==1){both(olColor>=0?simColor(olColor):0x050505);if(olColor>=0)arrow(directions[olColor]);else icon(IconNames.Diamond)}
    else if(olStage==2){both(olStable>0?0x00ff40:0xffcc00);showValue(24,now)}
    else {both(0x8844ff);icon(IconNames.EighthNote)}
}
// 47 — bersaglio a distanza: 5 round, 2/1/0 punti in base all'errore.
function precisionInput(k: number,now: number){
    if(k!=64 || precisionState!=0)return
    if(!sonarValid()){feedback(0xff8800,IconNames.Confused,[440,330]);return}
    precisionError=Math.abs(distance-precisionTarget)
    precisionScore+=precisionError<=2?2:precisionError<=5?1:0
    precisionRound++;precisionState=1;precisionAt=now+2300
    scoreFeedback(precisionError<=5)
}
function precisionTick(now: number){
    stopMotor()
    if(precisionState==1 && now>=precisionAt){
        if(precisionRound>=5){win();return}
        precisionTarget=randint(15,40);precisionState=0
    }
}
function precisionVisual(now: number){
    both(precisionState==0?0x33ccff:precisionError<=2?0x00ff44:precisionError<=5?0xffcc00:0xff3300)
    showValue(precisionState==0?precisionTarget:Math.min(99,precisionError),now)
}
// 48 — prova di equilibrio: riproduci una direzione d'inclinazione a motori fermi.
function tiltTick(now: number){
    stopMotor()
    if(tiltState==1){
        if(now>=tiltAt){
            if(tiltRound>=5){win();return}
            tiltGoal=(tiltGoal+randint(1,3))%4;tiltState=0;tiltAt=now+8000;tiltStable=0
        }
        return
    }
    let x=input.acceleration(Dimension.X),y=input.acceleration(Dimension.Y)
    if(now<tiltCalAt){tiltBaseX=x;tiltBaseY=y;return}
    x-=tiltBaseX;y-=tiltBaseY
    let value=tiltGoal==0?y:tiltGoal==1?x:tiltGoal==2?-y:-x
    if(value>350){if(tiltStable==0)tiltStable=now}
    else tiltStable=0
    if((tiltStable>0 && now-tiltStable>=550)||now>=tiltAt){
        if(tiltStable>0 && now-tiltStable>=550){tiltScore++;scoreFeedback(true)}
        else scoreFeedback(false)
        tiltRound++;tiltState=1;tiltAt=now+1400
    }
}
function tiltVisual(now: number){
    both(tiltStable>0?0x00ff44:0x2066ff);arrow(directions[tiltGoal])
}
// 49 — Morse: sinistra = punto, destra = linea; OK verifica.
function morseInput(k: number,now: number){
    if(morseState!=0)return
    if(k==21){morseEntry=0;morseCount=0;beep(330,65);return}
    if(k==68 || k==67){
        if(morseCount<3){
            morseEntry=morseEntry*2+(k==67?1:0);morseCount++
            cue([k==67?523:784],[k==67?240:65])
        }
        return
    }
    if(k==64){
        if(morseCount==0){feedback(0xff8800,IconNames.Confused,[440,330]);return}
        let ok=morseCount==morseLen[morseLetter] && morseEntry==morseBits[morseLetter]
        if(ok)morseScore++
        morseRound++;morseState=1;morseAt=now+2100;scoreFeedback(ok)
    }
}
function morseTick(now: number){
    stopMotor()
    if(morseState==1 && now>=morseAt){
        if(morseRound>=5){win();return}
        morseLetter=(morseLetter+randint(1,7))%8;morseEntry=0;morseCount=0;morseState=0;morseAt=now
    }
}
function morseVisual(now: number){
    if(morseState==0){
        both(0x4922ff)
        if(Math.idiv(now-morseAt,900)%2==0)drawPattern(morseGlyphs[morseLetter],450+morseLetter)
        else showDigit(morseCount)
    }else{
        let i=Math.idiv(now-(morseAt-2100),550)%morseLen[morseLetter]
        let bit=(morseBits[morseLetter]>>(morseLen[morseLetter]-1-i))&1
        both(bit==0?0x0088ff:0xffbb00);drawPattern(signPatterns[bit==0?3:1],470+bit)
    }
}
// 50 — escape room: luce, chiave a distanza, codice visivo, verifica.
function escapeTick(now: number){
    stopMotor()
    if(escapeStage==0){
        if(detectedFlash(now)){escapeStage=1;escapeStable=0;feedback(0x00ff88,IconNames.Yes,[523,659,784])}
    }else if(escapeStage==1){
        if(sonarValid() && distance>=10 && distance<=20){
            if(escapeStable==0)escapeStable=now
            if(now-escapeStable>700){escapeStage=2;escapeAt=now+500;feedback(0xffcc00,IconNames.Diamond,[587,784])}
        }else escapeStable=0
    }else if(escapeStage==2 && now>=escapeAt+3000){escapeStage=3;escapeInput=[];feedback(0x8844ff,IconNames.Confused,[392,587])}
}
function escapeInputKey(k: number,now: number){
    if(escapeStage!=3)return
    let d=digitCodes.indexOf(k)
    if(k==68 || k==82){escapeInput=[];beep(330,65);return}
    if(d>=1 && d<=4){if(escapeInput.length<3){escapeInput.push(d);beep(400+d*90,65)}return}
    if(k!=64)return
    if(escapeInput.length==3 && escapeInput[0]==escapeCode[0] && escapeInput[1]==escapeCode[1] && escapeInput[2]==escapeCode[2]){win();return}
    scoreFeedback(false);escapeInput=[];escapeStage=2;escapeAt=now+600
}
function escapeVisual(now: number){
    if(escapeStage==0){both(0);icon(now<lightCalUntil?IconNames.Asleep:IconNames.SmallDiamond)}
    else if(escapeStage==1){both(0x00ccff);icon(IconNames.Target)}
    else if(escapeStage==2){both(0xffcc00);showDigit(escapeCode[Math.max(0,Math.idiv(now-escapeAt,1000))%3])}
    else {both(0x6633ff);if(escapeInput.length>0)showDigit(escapeInput[escapeInput.length-1]);else icon(IconNames.Square)}
}

// 51 — tabelline 1–10. Menu 0=miste, 1..10=singola, OK avvia.
// Ogni tabellina fissa contiene tutti i moltiplicatori 1..10 in ordine casuale.
// Nella sfida mista ogni primo fattore 1..10 compare una volta.
function tableMenu(now: number) {
    tablePhase=0;tableChoice=[];tableAnswer=[];tableOrder=[]
    tableSelected=0;tableRound=0;tableScore=0;tableA=0;tableB=0;tableExpected=0
    tableAt=now;tableEntryAt=now;tableCorrect=false
    done=false;resultAt=0;eventUntil=0;stopMotor()
}
function tableStart(now: number) {
    tableSelected=answerValue(tableChoice)
    tableOrder=[]
    for(let i=1;i<=10;i++)tableOrder.push(i)
    for(let i=9;i>0;i--){
        let j=randint(0,i)
        let a=tableOrder[i];tableOrder[i]=tableOrder[j];tableOrder[j]=a
    }
    tableRound=0;tableScore=0
    tableQuestion(now)
}
function tableQuestion(now: number) {
    tablePhase=1;tableAnswer=[];tableAt=now;tableEntryAt=now
    tableA=tableSelected==0?tableOrder[tableRound]:tableSelected
    tableB=tableSelected==0?randint(1,10):tableOrder[tableRound]
    tableExpected=tableA*tableB
    beep(659,90)
}
// Mostra 10 in un'unica immagine 5x5, adatto agli operandi e al punteggio.
function tableTen() {
    drawPattern("1011110101101011010110111",490)
}
function tableNumber(n: number,t: number) {
    if(n<=9)showDigit(n)
    else if(n==10)tableTen()
    else {
        // Separare le cifre con un breve vuoto: 11, 99 e 100 restano leggibili.
        let count=n>=100?3:2
        let phase=Math.idiv(Math.max(0,t),480)%(count*2)
        if(phase%2==1)drawPattern("0000000000000000000000000",491)
        else {
            let pos=Math.idiv(phase,2)
            let place=count==3 && pos==0?100:pos==count-2?10:1
            showDigit(Math.idiv(n,place)%10)
        }
    }
}
function tableQuizInput(k: number,now: number) {
    if(done){
        if(k==64){tableMenu(now);feedback(0x33ccff,IconNames.Yes,[523,659])}
        return
    }
    if(tablePhase==0){
        if(k==68){tableChoice=[];tableEntryAt=now;beep(330,65);return}
        let d=digitCodes.indexOf(k)
        if(d>=0){
            if(tableChoice.length>=2 || (tableChoice.length==1 && tableChoice[0]==0))tableChoice=[]
            tableChoice.push(d)
            if(answerValue(tableChoice)>10){
                tableChoice=[];feedback(0xff8800,IconNames.No,[330,220])
            }else {tableEntryAt=now;beep(440+d*30,65)}
            return
        }
        if(k==64){tableStart(now);return}
        return
    }
    if(tablePhase!=1)return
    if(k==68){tableAnswer=[];tableAt=now;tableEntryAt=now;beep(330,65);return}
    let d=digitCodes.indexOf(k)
    if(d>=0){
        if(tableAnswer.length<3){
            tableAnswer.push(d);tableEntryAt=now
            beep(440+d*35,65)
        }
        return
    }
    if(k!=64)return
    if(tableAnswer.length==0){feedback(0xff8800,IconNames.Confused,[440,330]);return}
    tableCorrect=answerValue(tableAnswer)==tableExpected
    if(tableCorrect)tableScore++
    tableRound++;tablePhase=2;tableAt=now+3500
    scoreFeedback(tableCorrect)
}
function tableQuizTick(now: number) {
    stopMotor()
    if(tablePhase==2 && now>=tableAt){
        if(tableRound>=10){
            done=true;resultAt=now;tablePhase=3
            if(tableScore==10)feedback(0x22ff55,IconNames.Happy,[523,659,784,1047])
            else feedback(0x33ccff,IconNames.Happy,[392,523,659,784])
        } else tableQuestion(now)
    }
}
function tableQuizVisual(now: number) {
    if(tablePhase==0){
        both(0x3366cc)
        tableNumber(answerValue(tableChoice),now-tableEntryAt)
    }else if(tablePhase==2){
        both(tableCorrect?0x00ff44:0xff4020)
        tableNumber(tableExpected,now-(tableAt-3500)-430)
    }else if(tablePhase==1){
        if(tableAnswer.length>0){
            both(0x6633ff)
            // Ultima cifra immessa subito visibile; poi revisione del valore.
            if(now-tableEntryAt<380)showDigit(tableAnswer[tableAnswer.length-1])
            else tableNumber(answerValue(tableAnswer),now-tableEntryAt-380)
        }else{
            // A, ×, B, ? in fasi chiare e ripetute con colori distinti.
            let phase=Math.idiv(Math.max(0,now-tableAt),900)%4
            if(phase==0){both(0x00bbee);tableNumber(tableA,0)}
            else if(phase==1){both(0xffaa22);drawPattern(signPatterns[2],492)}
            else if(phase==2){both(0x00bbee);tableNumber(tableB,0)}
            else {both(0x3366cc);icon(IconNames.Confused)}
        }
    }
}

// Ritorna true quando il nuovo gioco ha consumato il comando.
// # e * sono gestiti sempre prima di questo punto.
function ultimateInput(k: number,repeat: boolean,now: number): boolean{
    if(mode<35 || pending>=0)return false
    if(repeat)return true
    if(now<readyAt)return true
    if(mode==51){tableQuizInput(k,now);return true}
    // Dopo il risultato, # sempre disponibile; OK torna a standby.
    if(done)return false
    if(mode==35 && (directionIndex(k)>=0 || k==64 || k==82 || k==90)){teachInput(k,now);return true}
    if(mode==38 && directionIndex(k)>=0){petCare(directionIndex(k),now);return true}
    if(mode==41){safeInput(k,now);return true}
    if(mode==42){quizInput(k,now);return true}
    if(mode==44 && k==64){accelArmed=false;guardAlert=false;silence();feedback(0x00bbff,IconNames.Yes,[440,660]);return true}
    if(mode==46 && directionIndex(k)>=0){olympicInput(k,now);return true}
    if(mode==47 && k==64){precisionInput(k,now);return true}
    if(mode==49){morseInput(k,now);return true}
    if(mode==50){escapeInputKey(k,now);return true}
    return false
}
function ultimateTick(now: number){
    if(mode==35)teachTick(now)
    else if(mode==36 || mode==37 || mode==40)signalsTick(now,mode)
    else if(mode==38)tamagotchiTick(now)
    else if(mode==39)radarTick(now)
    else if(mode==41)stopMotor()
    else if(mode==42)quizTick(now)
    else if(mode==43)rhythmTick(now)
    else if(mode==44)antiTheftTick(now)
    else if(mode==45)shadowTick(now)
    else if(mode==46)olympicTick(now)
    else if(mode==47)precisionTick(now)
    else if(mode==48)tiltTick(now)
    else if(mode==49)morseTick(now)
    else if(mode==50)escapeTick(now)
    else if(mode==51)tableQuizTick(now)
}
function ultimateVisual(now: number) {
    if(mode==35){
        both(routeState==1?0x22ff44:routeState==2?0x00ccee:0x6944ff)
        if(routeState==1 && routeMoveUntil>now)arrow(routeKey)
        else showValue(route.length,now)
    }
    else if(mode==36 || mode==37 || mode==40)signalVisual(now)
    else if(mode==38)petVisual(now)
    else if(mode==39)radarVisual(now)
    else if(mode==41)safeVisual(now)
    else if(mode==42)quizVisual(now)
    else if(mode==43)rhythmVisual(now)
    else if(mode==44){
        if(guardAlert){let v=Math.idiv(now,250)%2;rgb(v==0?0xff0000:0x0000ff,v==0?0x0000ff:0xff0000);icon(IconNames.Angry)}
        else {both(0x0022aa);icon(IconNames.Target)}
    }
    else if(mode==45){both(shadowFoundAt>0?0x440088:0x000000);icon(shadowFoundAt>0?IconNames.Asleep:IconNames.Target)}
    else if(mode==46)olympicVisual(now)
    else if(mode==47)precisionVisual(now)
    else if(mode==48)tiltVisual(now)
    else if(mode==49)morseVisual(now)
    else if(mode==50)escapeVisual(now)
    else if(mode==51)tableQuizVisual(now)
}

function behavior(now: number) {
    if(done || mode==0 || pending>=0 || now<readyAt){stopMotor();return}
    let t=now-readyAt
    if(mode==1 || mode==2 || mode==16 || mode==24){
        manual(now)
        if(mode==24 && near(18)){stopMotor();win()}
    } else if(mode==3) avoid(now,100)
    else if(mode==4){followSmart(now)}
    else if(mode==5 || mode==6){
        track(now,mode==6?120:95)
    } else if(mode==7)lightFollow()
    else if(mode==8){
        avoid(now,85);beep(Math.idiv(t,350)%2==0?440:660,115)
    } else if(mode==9){
        if(near(18)){win()}
        else {drive(78,78);beep(Math.idiv(t,700)%2==0?660:440,130)}
    } else if(mode==10 || mode==20) dance(now,mode==20)
    else if(mode==11){
        let n=Math.idiv(t,650)
        if(n!=step){step=n;beep(260+(n%3)*55,180)}
        if(near(15))stopMotor()
        else if(n%4==0)drive(65,-65)
        else if(n%4==2)drive(65,65)
        else stopMotor()
    } else if(mode==12){guardTick(now,false)}
    else if(mode==13){
        // Ignorare suoni prodotti dal robot stesso, attivare con battito forte.
        if(soundUntil==0 && soundIndex>=soundNotes.length && now-lastToneAt>450 && now-clapAt>650){
            let s=input.soundLevel()
            if(s<100)clapArmed=true
            if(s>155 && clapArmed){
                clapArmed=false;clapAt=now;clapRun=!clapRun
                if(!clapRun)stopMotor()
                feedback(clapRun?0x00ff88:0xff2020,clapRun?IconNames.Happy:IconNames.No,clapRun?[523,784]:[440,220])
            }
        }
        if(clapRun)avoid(now,75)
        else stopMotor()
    } else if(mode==14){
        if(now<turnUntil)drive(75,-75)
        else if(near(16) && lastStatus!=1){turnUntil=now+450;status(1)}
        else {stopMotor();if(!near(22))lastStatus=0}
    } else if(mode==15 || mode==27){
        stopMotor()
        if(near(19) && lastStatus!=4) status(4)
        else if(!near(23))lastStatus=0
        if(mode==27 && lastStatus==4 && Math.idiv(t,1800)!=step){
            step=Math.idiv(t,1800);beep(740+(step%3)*100,135)
        }
    } else if(mode==17){
        if(sonarValid() && distance>=15 && distance<=60){drive(85,85);beep(520,65)}
        else if(near(15)) {win()}
        else stopMotor()
    } else if(mode==18)simTick(now)
    else if(mode==19){
        let n=Math.idiv(t,550)
        if(n!=step){step=n;randL=randint(-1,1)*75;randR=randint(-1,1)*75;beep(randint(280,980),100)}
        if(near(15)){stopMotor();status(1)}else if(t%550<340)drive(randL,randR)
        else stopMotor()
        if(t>25000)win()
    } else if(mode==21){
        let n=Math.idiv(t,420)
        if(n!=step){step=n;beep(300+(n%7)*95,120)}
        if(near(14))stopMotor()
        else if(n%4==0)drive(65,-65)
        else if(n%4==2)drive(-65,65)
        else stopMotor()
    } else if(mode==22){
        if(near(15))stopMotor()
        else if(t%1500<450)drive(65,65)
        else stopMotor()
    } else if(mode==23){
        if(near(15))stopMotor()
        else if(t%850<320)drive(75,65)
        else stopMotor()
        if(Math.idiv(t,850)!=step){step=Math.idiv(t,850);beep(180+(step%4)*30,160)}
    } else if(mode==25) {
        stopMotor()
        let n=Math.idiv(t,1700)
        if(n!=step){step=n;gamePressed=false;beep(n%3==2?880:350,95)}
    } else if(mode==26)stopMotor()
    else if(mode==28)stopMotor()
    else if(mode==29)magicTick(now)
    else if(mode==30)guardTick(now,true)
    else if(mode==31)reflexTick(now)
    else if(mode==32)courierTick(now)
    else if(mode==33)petTick(now)
    else if(mode==34)mazeTick(now)
    else if(mode>=35)ultimateTick(now)
}
function visuals(now: number) {
    if(pending>=0){
        showValue(pending,now-pendingAt)
        both(pending>MAX_MODE?0xff0000:pending==0?0x222222:colors[pending])
        return
    }
    if(now<eventUntil){both(eventColor);icon(eventIcon);return}
    if(mode==0){
        both(now-idleSince>18000?0x030308:0x081020)
        icon(now-idleSince>18000 || Math.idiv(now,1300)%4==0?IconNames.Asleep:IconNames.Happy);return
    }
    if(done){
        let palette=[0xff0040,0xffcc00,0x00ff80,0x00aaff,0xa000ff]
        let n=Math.idiv(now-resultAt,250)%5
        rgb(palette[n],palette[(n+2)%5])
        if(mode==6)showValue(finishSeconds,now-resultAt)
        else if(mode==42)showValue(quizScore,now-resultAt)
        else if(mode==46)showDigit(olScore)
        else if(mode==47)showValue(precisionScore,now-resultAt)
        else if(mode==48)showDigit(tiltScore)
        else if(mode==49)showDigit(morseScore)
        else if(mode==51)tableNumber(tableScore,now-resultAt)
        else icon(IconNames.Happy)
        return
    }
    if(now<readyAt){
        both(colors[mode])
        if(now-activeAt<230)icon(IconNames.Yes)
        else showValue(mode,now-activeAt-230)
        return
    }
    let t=now-readyAt;let beat=Math.idiv(t,250)
    if(mode>=35){ultimateVisual(now);return}
    if(mode==18)return
    if(mode==1 || mode==2 || mode==16 || mode==24){
        let c=colors[mode]
        if(mode==16){
            let lum=Math.idiv(pins.analogReadPin(AnalogPin.P1)+pins.analogReadPin(AnalogPin.P0),2)
            c=lum<500?0xffffff:0x102030
        }
        if(manualDir==21){both(0xff2020);arrow(manualDir);if(beat%2==0)beep(350,70)}
        else if(manualDir==68){rgb(beat%2==0?0xff8800:0,c);arrow(manualDir)}
        else if(manualDir==67){rgb(c,beat%2==0?0xff8800:0);arrow(manualDir)}
        else {both(c);if(manualDir==70)arrow(70);else icon(icons[mode])}
    } else if(mode==8){rgb(beat%2==0?0xff0000:0x0033ff,beat%2==0?0x0033ff:0xff0000);icon(icons[mode])}
    else if(mode==9){rgb(beat%2==0?0xff0000:0xff8800,beat%2==0?0xff8800:0xff0000);icon(icons[mode])}
    else if(mode==10 || mode==19 || mode==20 || mode==21){
        let palette=[0xff0055,0xff8800,0x00ff55,0x00ccff,0x9900ff]
        rgb(palette[beat%5],palette[(beat+2)%5]);icon(beat%2==0?icons[mode]:IconNames.Fabulous)
    } else if(mode==12 || mode==30){guardVisual(now)}
    else if(mode==4){
        if(!sonarValid() || distance>68){both(beat%2==0?0x003366:0x001122);icon(IconNames.Confused)}
        else if(distance<=19){both(0xffaa00);icon(IconNames.Heart)}
        else {both(0x00ff33);icon(IconNames.Happy)}
    }
    else if(mode==13){both(clapRun?0x00ff40:0x003070);icon(clapRun?IconNames.Happy:IconNames.Asleep)}
    else if(mode==15 || mode==27){both(near(19)&&(beat%2==0)?0xff88dd:colors[mode]);icon(near(19)?IconNames.Heart:icons[mode])}
    else if(mode==17){both(near(22)?0xff3300:near(42)?0xffdd00:0x00ee55);icon(icons[mode])}
    else if(mode==25){
        let p=Math.idiv(t,1700)%3
        both(p==0?0xff0000:p==1?0xffbb00:0x00ff00)
        icon(p==2?IconNames.Yes:IconNames.No)
    } else if(mode==5 || mode==6 || mode==32){
        let v=line()
        if(blockedAt>0 && mode==32){both(0xff0000);icon(IconNames.No)}
        else if(v==0){both(0xff8800);icon(IconNames.Confused)}
        else if(v==1){rgb(0,0xffcc00);arrow(67)}
        else if(v==2){rgb(0xffcc00,0);arrow(68)}
        else {both(colors[mode]);icon(icons[mode])}
    }
    else if(mode==28){diagTick(now)}
    else if(mode==29){
        both(smartZone<0?0x160020:[0xff0066,0x00ddff,0x9933ff][smartZone])
        icon(smartZone<0?IconNames.SmallDiamond:IconNames.Diamond)
    }
    else if(mode==31){
        if(reflexState==0){both(0xff0000);icon(IconNames.No)}
        else if(reflexState==1){both(0x00ff00);arrow(70)}
        else if(reflexState==2){both(0x00ff99);diagNumber(reflexResult,now)}
        else {both(0xff8800);icon(IconNames.Sad)}
    }
    else if(mode==33){
        both(near(25)?0xff88dd:beat%2==0?0x401040:0x180018)
        icon(near(25)?IconNames.Heart:beat%8<3?IconNames.Asleep:IconNames.Happy)
    }
    else if(mode==34){both(now<mazeCooldown?0xff8800:0x4444ff);icon(now<mazeCooldown?IconNames.Target:IconNames.Chessboard)}
    else if(mode==11 || mode==22 || mode==23){both(beat%4==0?0x100020:colors[mode]);icon(icons[mode])}
    else {both(colors[mode]);icon(icons[mode])}
}

// Alimentazione e sicurezza: disabilitare audio sul connettore P0 (LDR_R).
// L'altoparlante integrato V2 rimane attivo.
pins.setAudioPinEnabled(false)
music.setBuiltInSpeakerEnabled(true)
music.setVolume(110)
pins.setPull(DigitalPin.P12,PinPullMode.PullUp)
pins.setPull(DigitalPin.P13,PinPullMode.PullUp)
pins.setPull(DigitalPin.P14,PinPullMode.PullNone)
pins.setPull(DigitalPin.P15,PinPullMode.PullNone)
reg(1,0);reg(2,0);reg(3,0);reg(4,0)
rgb(0x0033ff,0x00ff88)
feedback(0x00ddee,IconNames.Happy,[392,587,784,1047])
input.onButtonPressed(Button.AB,function(){emergency()})
input.onButtonPressed(Button.A,function(){
    if(mode==0 && pending<0)startMode(28)
    else if(mode==28)nextDiag(-1)
    else if(mode==1 || mode==2 || mode==16 || mode==24){speedTrim=Math.max(-35,speedTrim-15);beep(440,80)}
    else {soundVolume=Math.max(0,soundVolume-15);music.setVolume(soundVolume);feedback(0x3344ff,IconNames.EighthNote,[440])}
})
input.onButtonPressed(Button.B,function(){
    if(mode==28)nextDiag(1)
    else if(mode==1 || mode==2 || mode==16 || mode==24){speedTrim=Math.min(10,speedTrim+15);beep(660,80)}
    else {soundVolume=Math.min(230,soundVolume+15);music.setVolume(soundVolume);feedback(0x33bbff,IconNames.EighthNote,[660])}
})
input.onLogoEvent(TouchButtonEvent.Pressed,function(){
    if(mode==33 && input.runningTime()>=readyAt){
        petRespondAt=input.runningTime()+1500
        feedback(0xff55aa,IconNames.Heart,[523,659,784,988])
    }else if(mode==38 && input.runningTime()>=readyAt){petCare(1,input.runningTime())}
})
basic.forever(function(){
    let now=input.runningTime()
    if(wantSonar() && now>=senseAt){
        senseAt=now+95
        sonarPoll()
    }
    basic.pause(15)
})
basic.forever(function(){
    let now=input.runningTime()
    // La coda conserva le cifre e OK; # ha la priorità e svuota la coda.
    if(keyQueue.length>0){
        let k=keyQueue.shift();let rep=repeatQueue.shift()
        command(k,rep)
    }
    if(pending>=0 && now-pendingAt>10000){pending=-1;digitCount=0;emergency()}
    if(keyQueue.length>0 && keyQueue[0]==74){emergency()}
    if(now>=tickTime){
        tickTime=now+25
        behavior(now)
        if(keyQueue.length>0 && keyQueue[0]==74){emergency()}
        else visuals(now)
    }
    soundTick(now)
    basic.pause(10)
})
