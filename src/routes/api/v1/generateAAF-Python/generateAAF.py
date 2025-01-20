import aaf2
import sys
import json

# Hilfsfunktion zum Kürzen von Kommentaren
def truncate_comment(comment, max_length=250):
    if len(comment) <= max_length:
        return comment  # Kein Kürzen erforderlich

    # Teile den Kommentar in Wörter
    words = comment.split()
    truncated = ""
    last_word = words[-1]  # Letztes Wort

    for word in words:
        if len(truncated) + len(word) + len(" ... ") + len(last_word) <= max_length:
            truncated += (word + " ")
        else:
            break

    # Füge "..." und das letzte Wort hinzu
    truncated = truncated.strip() + " ... " + last_word
    return truncated


def main():
    # Lies die Eingabe von stdin
    input_data = json.loads(sys.stdin.read())
    markers = input_data['markers']
    output_path = input_data['outputPath']
    

    with aaf2.open(output_path, 'w') as f:
        event_mob_slot = f.create.EventMobSlot()
        event_mob_slot['EditRate'].value = '25'
        event_mob_slot['SlotID'].value = 1000
        event_mob_slot['PhysicalTrackNumber'].value = 1

        sequence = f.create.Sequence("DescriptiveMetadata")

        for marker in markers:
            descriptive_marker = f.create.DescriptiveMarker()
            descriptive_marker['Length'].value = marker['Length']['value']
            descriptive_marker['DescribedSlots'].value = {1}
            descriptive_marker['Position'].value = marker['Position']['value']
            descriptive_marker['Comment'].value = truncate_comment(marker['Comment']['value'])
            descriptive_marker['CommentMarkerUser'].value = "Lira"
            sequence.components.append(descriptive_marker)

            # Ausgabe des Position-Wertes
            # print(f"Descriptive Marker Length: {descriptive_marker['Length'].value}")
            # print(f"Descriptive Marker Position: {descriptive_marker['Position'].value}")
            # print(f"Descriptive Marker Comment: {descriptive_marker['Comment'].value}")


        event_mob_slot.segment = sequence

        composition_mob = f.create.CompositionMob()
        composition_mob.name = "marker_sequence"

        picture_slot = composition_mob.create_picture_slot()
        filler = f.create.Filler()
        filler.media_kind = "picture"
        filler.length = 500
        picture_slot.segment.components.append(filler)
        picture_slot['PhysicalTrackNumber'].value = 1

        composition_mob.slots.append(event_mob_slot)
        f.content.mobs.append(composition_mob)

if __name__ == "__main__":
    main()
