"""
Convert the Mortuary Roll TEI XML file into a JSON dataset
for use by the interactive map.

Current version:
    - extracts prayer number
    - extracts medieval title
    - extracts modern house name
    - extracts latitude/longitude
"""

from pathlib import Path
import json
import xml.etree.ElementTree as ET

# ---------------------------------------------------------
# Locate the XML file and set the storage location for JSON files
# ---------------------------------------------------------

project_root = Path(__file__).resolve().parent.parent

xml_file = project_root / "data" / "MS-SJC-N-00031.xml"
json_file = project_root / "data" / "mortuary_roll.json"

print(f"Looking for XML file:\n{xml_file}\n")

# ---------------------------------------------------------
# Read the XML
# ---------------------------------------------------------

tree = ET.parse(xml_file)
root = tree.getroot()

print("Success!")
print(f"The root element is: {root.tag}")

# ---------------------------------------------------------
# Define the TEI namespace
# ---------------------------------------------------------

ns = {
    "tei": "http://www.tei-c.org/ns/1.0"
}

# ---------------------------------------------------------
# Find all msItem elements
# ---------------------------------------------------------

msitems = root.findall(".//tei:msItem", ns)

# ---------------------------------------------------------
# Extract prayer information
# ---------------------------------------------------------
entries = []

entries_with_coordinates = 0
entries_without_coordinates = 0

missing_coordinates = []

for msitem in msitems:

    number = msitem.get("n")

    try:
        prayer_number = int(number)
    except (TypeError, ValueError):
        continue

    title = msitem.find("tei:title", ns)
    title_text = title.text.strip() if title is not None and title.text else ""

    org_name = msitem.find(".//tei:orgName", ns)
    house_text = org_name.text.strip() if org_name is not None and org_name.text else ""

    geo = msitem.find(".//tei:geo", ns)

    latitude = None
    longitude = None

    if geo is not None and geo.text:

        latitude_text, longitude_text = geo.text.split(",")

        latitude = float(latitude_text.strip())
        longitude = float(longitude_text.strip())

        entries_with_coordinates += 1

    else:

        entries_without_coordinates += 1
        missing_coordinates.append(prayer_number)

    entry = {
        "number": prayer_number,
        "title": title_text,
        "house": house_text,
        "latitude": latitude,
        "longitude": longitude
    }

    entries.append(entry)

# ---------------------------------------------------------
# Write the JSON file
# ---------------------------------------------------------

with open(json_file, "w", encoding="utf-8") as f:
    json.dump(entries, f, indent=4, ensure_ascii=False)

# ---------------------------------------------------------
# Display a summary
# ---------------------------------------------------------

print("\nSummary")
print("-" * 40)

print(f"Total msItems found:          {len(msitems)}")
print(f"Prayer entries extracted:     {len(entries)}")
print(f"Entries with coordinates:     {entries_with_coordinates}")
print(f"Entries without coordinates:  {entries_without_coordinates}")
print(f"\nJSON file written to:\n{json_file}")

if missing_coordinates:

    print("\nPrayers with missing coordinates:")

    for prayer in missing_coordinates:
        print(f"  {prayer}")

print("\nFirst five entries:\n")

for entry in entries[:5]:
    print(entry)