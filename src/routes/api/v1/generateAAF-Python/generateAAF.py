import aaf2
import sys
import json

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
            descriptive_marker['DescribedSlots'].value = {1}
            descriptive_marker['Position'].value = marker['Position']['value']
            descriptive_marker['Comment'].value = marker['Comment']['value']
            descriptive_marker['CommentMarkerUser'].value = "Lira"
            sequence.components.append(descriptive_marker)

            # Ausgabe des Position-Wertes
            print(f"Descriptive Marker Position: {descriptive_marker['Position'].value}")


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
