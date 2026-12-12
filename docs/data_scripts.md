---
description: How to download and explore the ForNet research data – Neo4j setup with Docker, alternative formats (GraphML, RDF, JSON) and the data model.
---

# Data and scripts

This is a quick guide to get started with the project's data. We also provide a
set of scripts to get you started with some of the dependencies and tools.

The data itself lives in a
[separate repository](https://github.com/Forgeries-and-Networks/data) and is
structured as a set of triples best explored through the functionality and user
interface of the Neo4j Community Edition Server. The following section shows how
the software can be deployed easily on a workstation.

We also provide a number of alternative formats to get you started with other
software tools.


## Getting started

The workflow depends on [Docker](https://www.docker.com). Make sure it is
installed for your platform of choice (Linux, Mac or Windows should all work).
[Docker Desktop](https://www.docker.com/products/docker-desktop/) should work as
well.

Download the
[scripts repository as a ZIP file](https://github.com/Forgeries-and-Networks/scripts/archive/refs/heads/master.zip)
and unpack it to a directory of your choice. Alternatively clone the repository
if you have git installed:

```bash
git clone https://github.com/Forgeries-and-Networks/scripts.git
```

Then use a terminal (CMD on Windows should work) and navigate to the directory
you just unpacked:

```bash
cd <path/to/directory>
```

Then also download the
[data repository as a ZIP file](https://github.com/Forgeries-and-Networks/data/archive/HEAD.zip)
and unpack it to a directory `data/` or use git clone instead:

```bash
git clone https://github.com/Forgeries-and-Networks/data.git ./data
```

Now start Neo4j with the following command

```bash
./run.sh neo4j
```

This will take a couple of minutes after which you should be able to access
http://localhost:7474 with your browser. In the Neo4j web UI, select 'No
authentication' and click "Connect".

Once you see the Neo4j web interface, open a second terminal and import the
actual data

```bash
./run.sh import <dataset>
```

There are currently two datasets, "full" (fully annotated version) and
"raw" (the raw facts without annotations). This will take roughly a minute.
After it finished, you should see the data in the Neo4j web interface at
http://localhost:7474


## Other formats

Neo4j gives you access to the data the same way as the research team was
working on it. For your convenience, this repository contains a number of
alternative formats and the code to produce them, see the `formats/` directory.

| Format | Description |
| --- | --- |
| `.dump` | Binary graph dump for importing into a [Neo4j Desktop](https://neo4j.com/download/) instance |
| `.cypher` | Text-based graph dump for importing into a Neo4j Community Edition server |
| `.graphml` | Graph format supported by many applications, most notably [Gephi](https://gephi.org/) |
| `.rdf.ttl` | RDF (Turtle) for tools such as [Apache Jena Fuseki](https://jena.apache.org/documentation/fuseki2/), Python's [rdflib](https://pypi.org/project/rdflib/) or Ruby's [rdf](https://rubygems.org/gems/rdf) gem. JSON-LD and RDF/XML variants are included as well. |
| `.sigma.json` | JSON format for [sigma.js](https://www.sigmajs.org/), a JavaScript library that can render the entire graph on a web page |
| `.cy.json` | JSON format for [Cytoscape.js](https://js.cytoscape.org/), another JavaScript library for graph visualization |

To run a fuseki server, use `./run.sh fuseki`, then go to http://localhost:3030
with your browser and log in with username `admin` and password `1234`. You can
then upload the `.ttl` files into a dataset and query the data with SPARQL.


## Generating the formats

To generate the formats yourself, start Neo4j and import the data (see above),
then install [uv](https://docs.astral.sh/uv/) on your machine and run

```bash
./run.sh formats <dataset>
```

Again, choose between datasets "raw" and "full", see above.


## Data model

The tables below document the structure of the graph in the "raw" dataset: the node
labels and relationship types together with their properties and data types, as exported
from Neo4j. They are generated from the file
[`raw.props.json`](/raw.props.json).

### Nodes

<PropertyList
  url="raw.props.json"
  scope="nodes"
/>

### Relationships

::: details Show all relationship types and their properties

<PropertyList
  url="raw.props.json"
  scope="relationships"
/>

:::
