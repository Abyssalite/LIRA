import type { RequestHandler } from "@sveltejs/kit";
import { wordMergeWithLevenshtein } from "$lib/wordMerge";

export const GET: RequestHandler = () => {
    const sptText = `sie sie hören bekamen bulletproof mein leben zwischen survival 
    touren bushcraft und bundeswehr von otto bulletproof gelesen von philipp böhme 
    zu diesem hörbuch gibt es zusatzmaterial es ist abrufbar unter dem link h t t p s 
    doppelpunkt flash flash www punkt m minus v g punkt d flash link flash wie kamin 
    unterstrich bulletproof flash dort befinden sich als ergänzung zum gehörten einige
    private fotos unter anderem aus der zeit in der bundeswehr es ist abrufbar unter 
    dem link h t t p s www punkt m minus v g punkt d flash link flash becoming unterstrich 
    bulletproof von bären übers leben lernen ich bin im paradies es ist hochsommer was hier 
    oben im norden bedeutet dass die luft tagsüber auch mal zwanzig grad warm wird und
    selbst in der nacht war es mit sieben grad recht mild recht mild heißt aber auch es
    ist durchaus feucht es regnet immer mal wieder ist die die sich oder neblig seit tagen
    bin ich unterwegs ohne einen pfad zu folgen manchmal gibt es eine zwanzig dreißig 
    zentimeter breite schneise von wildtieren in unterholz oder gebüsch getreten die großen
    karibus machen so etwas ansonsten fehlt jeder vorbereitete weg der blick auf die natur
    bleibt unverstellt ich bin nicht allein ich wandere mit fabio schäfer durch kanada auf
    dem rücken jeweils über fünfunddreißig kilo gepäck wir tragen outdoor montur und kameras
    sitz am körper und in unseren rucksäcken voran voran zu kommen auf unserem weg ist mühsam
    und gleichzeitig so unbegreiflich schön die gipfel der mackenzie mountains um uns herum 
    das wilde wasser am fluss vor uns die tannenbäume wälder und die ruhe diese abwesenheit 
    von lärm maschinen zivilisation einfach nur friedvoll wir sind harmonisch unterwegs während
    wir unserer route folgen ausgestattet mit altem kartenmaterial es fühlt sich an wie das leben 
    das ich mir als kleiner junge immer erträumt habe und dennoch wissen wir dass wir es nicht zu 
    sehr genießen dürfen fabio und ich gehen über freies feld wenn es möglich ist wir wollen wissen 
    was vor uns steht was sich um uns herum bewegt wobei wir nicht wählerisch sein können denn es 
    gibt hier wenig freie fläche wir haben die blicke überall in in der baumgruppen felsformationen 
    am flusslauf in der ferne auch wenn wir uns gut unterhalten sind wir jede sekunde im 
    alarmzustand auch wenn wir diesen trip genießen halten wir uns für die bedrohung bereit 
    sie könnte jederzeit auf uns zustürmen wird es brenzlig dann meistens richtig 
    wer so tief vordringt wie wir sollte sich nicht entspannen lässt eines der mächtigsten 
    tiere der welt dich dann doch in frieden ziehen weißt du das schon eine ecke weiter die
    nächste bedrohung lauern kann dass du dir keine fehler erlauben darfst du weißt dass es
    um alles geht mit jedem schritt was für ein gefühl wenn ich es empfinde dann weiß ich
    dass ich noch lebe dass dieses leben mir viel zu bieten hat ich genieße es mit jedem weiteren
    schritt durch die gefahr es ist erst der fünfte tag einer mission die ich mit fabio schäfer
    zusammen unternehme wir haben uns aussetzen lassen im hohen nordwesten kanadas seit tagen
    schlagen wir uns jetzt durch die landschaft eine wunderschöne wildnis durch das gebirge durch
    wälder gebüsch wiesen und gewässer es fühlt sich an wie das paradies und wir sind 
    gerade erst angekauft`;

    const buchText = `Sie hören Becoming Bulletproof. Mein Leben zwischen Survival-
                      Touren, Bushcraft und Bundeswehr
                      von Otto Bulletproof,
                      gelesen von Philipp Oehme.
                      Zu diesem Hörbuch gibt es Zusatzmaterial. Es ist abrufbar unter dem
                      Link https://www.m-vg.de/link/becoming_bulletproof/.
                      Dort befinden sich als Ergänzung zum Gehörten einige private
                      Fotos, u.a. aus der Zeit in der Bundeswehr.
                      2
                      Von Bären übers Leben lernen
                      Ich bin im Paradies. Es ist Hochsommer, was hier oben im Norden
                      bedeutet, dass die Luft tagsüber auch mal 20 Grad warm wird, und selbst
                      in der Nacht war es mit sieben Grad recht mild. Recht mild heißt aber
                      auch: Es ist durchaus feucht, es regnet immer mal wieder, ist diesig oder
                      neblig. Seit Tagen bin ich unterwegs, ohne einem Pfad zu folgen.
                      Manchmal gibt es eine 20, 30 Zentimeter breite Schneise, von Wildtieren
                      in Unterholz oder Gebüsch getreten, die großen Karibus machen so
                      etwas. Ansonsten fehlt jeder vorbereitete Weg, der Blick auf die Natur
                      bleibt unverstellt. Ich bin nicht allein, ich wandere mit Fabio Schäfer durch
                      Kanada, auf dem Rücken jeweils über 35 Kilo Gepäck. Wir tragen
                      Outdoor-Montur und Kamera-Sets am Körper und in unseren
                      Rucksäcken. Voranzukommen auf unserem Weg ist mühsam und
                      gleichzeitig so unbegreiflich schön, die Gipfel der MacKenzie Mountains
                      um uns herum, das wilde Wasser am Fluss vor uns, die Tannenwälder
                      und die Ruhe, diese Abwesenheit von Lärm, Maschinen, Zivilisation.
                      Einfach nur friedvoll. Wir sind harmonisch unterwegs, während wir
                      unserer Route folgen, ausgestattet mit altem Kartenmaterial. Es fühlt sich
                      an wie das Leben, das ich mir als kleiner Junge immer erträumt habe. Und
                      dennoch wissen wir, dass wir es nicht zu sehr genießen dürfen. Fabio und
                      ich gehen über freies Feld, wenn es möglich ist. Wir wollen wissen, was
                      vor uns steht, was sich um uns herum bewegt. Wobei wir nicht wählerisch
                      sein können, denn es gibt hier wenig freie Fläche. Wir haben die Blicke
                      überall, hinter Baumgruppen, Felsformationen, am Flusslauf in der Ferne.
                      Auch wenn wir uns gut unterhalten, sind wir jede Sekunde im
                      Alarmzustand. Auch wenn wir diesen Trip genießen, halten wir uns für die
                      Bedrohung bereit. Sie könnte jederzeit auf uns zustürmen.
                      3
                      Wird es brenzlig, dann meistens richtig. Wer so tief vordringt wie wir,
                      sollte sich nicht entspannen. Lässt eines der mächtigsten Tiere der Welt
                      dich dann doch in Frieden ziehen, weißt du, dass schon eine Ecke weiter
                      die nächste Bedrohung lauern kann. Dass du dir keine Fehler erlauben
                      darfst. Du weißt, dass es um alles geht, mit jedem Schritt. Was für ein
                      Gefühl! Wenn ich es empfinde, dann weiß ich, dass ich noch lebe, dass
                      dieses Leben mir viel zu bieten hat. Ich genieße es mit jedem weiteren
                      Schritt durch die Gefahr.
                      Es ist erst der fünfte Tag einer Mission, die ich mit Fabio Schäfer
                      zusammen unternehme. Wir haben uns aussetzen lassen im hohen
                      Nordwesten Kanadas. Seit Tagen schlagen wir uns jetzt durch die
                      Landschaft, eine wunderschöne Wildnis, durch das Gebirge, durch
                      Wälder, Gebüsch, Wiesen und Gewässer. Es fühlt sich an wie das
                      Paradies, und wir sind gerade erst angekommen.`;
    const startTime = process.hrtime.bigint();
    const result = wordMergeWithLevenshtein(sptText, buchText);
    const endTime = process.hrtime.bigint();
    return new Response(result + " \n" + Number(endTime - startTime) / 1e3, {
        headers: {
            "Content-Type": "text/plain; charset=utf-8"
        }
    });
};
