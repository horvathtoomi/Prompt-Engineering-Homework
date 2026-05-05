const INTROSPECTION_QUERY = `
  query IntrospectionQuery {
    __schema {
      types {
        name kind description
        fields(includeDeprecated: true) {
          name description
          isDeprecated deprecationReason
          args { name description type { name kind } }
          type { name kind ofType { name kind } }
        }
      }
      queryType { name }
      mutationType { name }
      subscriptionType { name }
    }
  }
`;

async function introspectGraphQL(endpoint, headers = {}) {
    const { data } = await axios.post(endpoint, {
        query: INTROSPECTION_QUERY
    }, { headers });

    return data.data.__schema;
}

function extractOperations(schema) {
    const rootTypes = [
      schema.queryType?.name,
      schema.mutationType?.name,
      schema.subscriptionType?.name,
    ].filter(Boolean);

    return schema.types
      .filter(t => rootTypes.includes(t.name))
      .flatMap(t => t.fields.map(f => ({
        operation: t.name,
        name: f.name,
        description: f.description,
        args: f.args,
        returnType: f.type,
        deprecated: f.isDeprecated,
      })));
}

const schema = await introspectGraphQL('https://api.example.com/graphql');
const ops = extractOperations(schema);
console.log(`${ops.length} operation kinyerve`);