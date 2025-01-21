import aaf2
import sys
import json

# Helper function to truncate comments
def truncate_comment(comment, max_length=250):
    """
    Truncates a comment to a maximum length while preserving readability.
    
    Parameters:
        comment (str): The comment to truncate.
        max_length (int): Maximum allowed length of the comment.

    Returns:
        str: Truncated comment with "..." appended if necessary.
    """
    if len(comment) <= max_length:
        return comment

    # Split the comment into words
    words = comment.split()
    truncated = ""
    last_word = words[-1]  # Last word of the comment

    for word in words:
        if len(truncated) + len(word) + len(" ... ") + len(last_word) <= max_length:
            truncated += (word + " ")
        else:
            break

    # Add "..." and the last word to the truncated comment
    truncated = truncated.strip() + " ... " + last_word
    return truncated


def main():
    """
    Main function to process markers and generate an AAF file.
    
    Reads marker data and output path from stdin, creates an AAF file,
    and writes the markers into the AAF composition.
    """
    # Read input data from stdin
    input_data = json.loads(sys.stdin.read())
    markers = input_data['markers']
    output_path = input_data['outputPath']

    # Create and write to the AAF file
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
