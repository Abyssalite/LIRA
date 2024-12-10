import * as CFB from "cfb";
import type { RequestHandler } from "@sveltejs/kit";
import { json } from "@sveltejs/kit";
import fs from "fs/promises";
import path from "path";
import { v4 as uuidv4 } from "uuid";

interface MarkerData {
    start?: number;
    end?: number;
    word?: string;
    status: string;
}


export const POST: RequestHandler = async ({ request }) => {
    try {
        const { projectName, sessionName } = await request.json();

        if (!projectName || !sessionName) {
            return json({ error: "Invalid input" }, { status: 400 });
        }

        const filePath = path.join("uploads", projectName, sessionName, "comparator.json");

        try {
            // Check if the JSON file exists
            await fs.access(filePath);

            // Read and parse the JSON file content
            const fileContent = await fs.readFile(filePath, "utf8");
            const data = JSON.parse(fileContent);

            // Validate data format
            if (
                !Array.isArray(data) ||
                data.some((item) => typeof item.end !== "number" || typeof item.status !== "string")
            ) {
                console.warn(`Invalid data format in session ${sessionName}`);
                return json({ error: "Invalid data format" }, { status: 400 });
            }


            const xmlContent = generateXMLContent(projectName, sessionName, data);

            console.log("XML-Inhalt:");
            console.log(xmlContent);

            const cfbBuffer = generateCFBContent(projectName, sessionName, xmlContent);

            return new Response(cfbBuffer, {
                headers: {
                    "Content-Type": "application/octet-stream",
                    "Content-Disposition": `attachment; filename="${projectName}_${sessionName}.AAF"`
                }
            });
        } catch (error) {
            console.error("Error in generateAAFasCFB:", error);
            return json({ error: "Internal Server Error" }, { status: 500 });
        }
    } catch (error) {
        console.error("Error in generateAAFasCFB:", error);
        return json({ error: "Invalid input" }, { status: 400 });
    }
};

function generateXMLContent(projectName: string, sessionName: string, data: MarkerData[]): string {
    const markers = data.map((item) => {
        const eventPosition = calculateEventPosition(item.start ?? 0);

        return `
            <CommentMarker>
                <EventComment>${item.status}: ${item.word ?? "Unknown Word"}</EventComment>
                <EventPosition>${eventPosition}</EventPosition>
                <ComponentDataDefinition>DataDef_DescriptiveMetadata</ComponentDataDefinition>
            </CommentMarker>
        `;
    }).join("\n");

    return `
    <AAF xmlns="http://www.amwa.tv/aafx/v2.0/20200101" xmlns:aaf="http://www.amwa.tv/aafx/v2.0/20200101" version="2.0">
        <Preface>
            <Dictionaries>
                <Dictionary>
                    <DataDefinitions>
                        <DataDefinition aaf:uid="DataDef_DescriptiveMetadata">
                            <DefinitionObjectName>Descriptive Metadata</DefinitionObjectName>
                            <DefinitionObjectDescription>Metadata used for comments</DefinitionObjectDescription>
                        </DataDefinition>
                    </DataDefinitions>
                </Dictionary>
            </Dictionaries>
            <ContentStorageObject>
                <ContentStorage>
                    <Packages>
                        <CompositionPackage>
                            <PackageTracks>
                                <EventTrack>
                                    <EventTrackEditRate>44100/1</EventTrackEditRate>
                                    <TrackSegment>
                                        <Sequence>
                                            <ComponentObjects>
                                                ${markers}
                                            </ComponentObjects>
                                            <ComponentDataDefinition>DataDef_DescriptiveMetadata</ComponentDataDefinition>
                                        </Sequence>
                                    </TrackSegment>
                                    <TrackID>1001</TrackID>
                                </EventTrack>
                            </PackageTracks>
                            <PackageLastModified>${new Date().toISOString()}</PackageLastModified>
                            <CreationTime>${new Date().toISOString()}</CreationTime>
                            <PackageName>${projectName} - ${sessionName}</PackageName>
                        </CompositionPackage>
                    </Packages>
                </ContentStorage>
            </ContentStorageObject>
            <IdentificationList>
                <Identification>
                    <ApplicationName>Custom AAF Generator</ApplicationName>
                    <ApplicationVersionString>1.0</ApplicationVersionString>
                    <ApplicationSupplierName>Your Company</ApplicationSupplierName>
                    <FileModificationDate>${new Date().toISOString()}</FileModificationDate>
                </Identification>
            </IdentificationList>
            <FileLastModified>${new Date().toISOString()}</FileLastModified>
            <ByteOrder>LittleEndian</ByteOrder>
        </Preface>
    </AAF>`;
}


function generateCFBContent(projectName: string, sessionName: string, xmlContent: string): Buffer {
    // Erstelle ein neues CFB-Container-Objekt
    const cfb = CFB.utils.cfb_new();

    // Füge XML-Daten als Stream hinzu
    CFB.utils.cfb_add(cfb, `${projectName}_${sessionName}.xml`, xmlContent);

    // Exportiere die CFB-Daten als Buffer
    const cfbBuffer = CFB.write(cfb, { type: "buffer" });

    //console.log("CFB-Buffer (Hex):", cfbBuffer.toString("hex"));

    // Überprüfen Sie, ob der Buffer gültig ist
    if (!cfbBuffer || cfbBuffer.length === 0) {
        throw new Error("CFB-Buffer ist leer oder ungültig.");
    }

    debugCFBContent(cfbBuffer);

    return cfbBuffer;
}

function debugCFBContent(cfbBuffer: Buffer): void {
    const cfb = CFB.read(cfbBuffer, { type: "buffer" });
    console.log("CFB-Inhalt:");
    cfb.FileIndex.forEach((entry) => {
        console.log(`- Name: ${entry.name}, Typ: ${entry.type}`);
    });
}

function calculateEventPosition(startTimeInSeconds: number): number {
    const editRate = 44100; // Samples pro Sekunde
    return Math.round(startTimeInSeconds * editRate);
}
