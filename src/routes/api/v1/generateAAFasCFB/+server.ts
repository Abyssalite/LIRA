import * as CFB from "cfb";
import type { RequestHandler } from "@sveltejs/kit";
import { json } from "@sveltejs/kit";

export const POST: RequestHandler = async ({ request }) => {
    try {
        const { projectName, sessionName } = await request.json();

        if (!projectName || !sessionName) {
            return json({ error: "Invalid input" }, { status: 400 });
        }

        const xmlContent = generateAAFContent();
        console.log("XML-Inhalt:");
        console.log(xmlContent);
        const cfbBuffer = generateAAFAsCFB(projectName, sessionName, xmlContent);

        return new Response(cfbBuffer, {
            headers: {
                "Content-Type": "application/octet-stream",
                "Content-Disposition": `attachment; filename="${projectName}_${sessionName}.aaf"`
            }
        });
    } catch (error) {
        console.error("Error in generateAAFasCFB:", error);
        return json({ error: "Internal Server Error" }, { status: 500 });
    }
};

// Funktion zum Generieren des XML-Inhalts
function generateAAFContent(): string {
    return `
    <aaf:Composition 
    xmlns="http://www.aafassociation.org/aafx/v1.1/20090617"
    xmlns:aaf="http://www.aafassociation.org/aafx/v1.1/20090617"
    xmlns:this="urn:uuid:8b6886f6-c6ac-4a5a-8158-309a238c1a08"
    version="1.1">
    <Extensions>
        <Extension>
            <Identification>urn:uuid:8b6886f6-c6ac-4a5a-8158-309a238c1a08</Identification>
            <Symbolspace>urn:uuid:8b6886f6-c6ac-4a5a-8158-309a238c1a08</Symbolspace>
            <Definitions>
                <PropertyDefinition>
                    <Identification>urn:uuid:00000000-0000-0000-8000-000000000000</Identification>
                    <Symbol>Baseline</Symbol>
                    <Name>Baseline</Name>
                    <LocalIdentification>60000</LocalIdentification>
                    <Type>ProductVersionType</Type>
                    <IsOptional>true</IsOptional>
                    <MemberOf>Package</MemberOf>
                </PropertyDefinition>
            </Definitions>
        </Extension>
    </Extensions>
    <aaf:Header>
        <aaf:Project>
            <aaf:Name>24324534</aaf:Name>
            <aaf:Description>8888</aaf:Description>
        </aaf:Project>
    </aaf:Header>
    <aaf:Timeline>
        <aaf:Tracks>
            <aaf:Track>
                <aaf:Markers>
                    <aaf:Marker>
                        <aaf:Word>Example</aaf:Word>
                        <aaf:Time>00:01:00:00</aaf:Time>
                        <aaf:Duration>00:00:10:00</aaf:Duration>
                        <aaf:Type>missing in audio</aaf:Type>
                    </aaf:Marker>
                </aaf:Markers>
            </aaf:Track>
        </aaf:Tracks>
    </aaf:Timeline>
</aaf:Composition>`;
}

function generateAAFAsCFB(projectName: string, sessionName: string, xmlContent: string): Buffer {
    // Erstelle ein neues CFB-Container-Objekt
    const cfb = CFB.utils.cfb_new();

    // Füge XML-Daten als Stream hinzu
    CFB.utils.cfb_add(cfb, `${projectName}_${sessionName}.xml`, xmlContent);

    // Exportiere die CFB-Daten als Buffer
    const cfbBuffer = CFB.write(cfb, { type: "buffer" });

    console.log("CFB-Buffer (Hex):", cfbBuffer.toString("hex"));

    return cfbBuffer;
}
