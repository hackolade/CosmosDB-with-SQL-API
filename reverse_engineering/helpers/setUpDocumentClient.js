const { CosmosClient } = require('@azure/cosmos');
const { hckFetchAzureCoreHttpClient } = require('@hackolade/fetch');

function getEndpoint(data) {
	const hostWithPort = /:\d+/;
	if (hostWithPort.test(data.host)) {
		return data.host;
	}
	if (data.port) {
		return data.host + ':' + (data.port || '443');
	}
}

function setUpDocumentClient(connectionInfo) {
	const endpoint = getEndpoint(connectionInfo);
	const key = connectionInfo.accountKey;
	const connectionPolicy = {
		requestTimeout: 30000,
		// Otherwise the SDK retries a read that timed out, up to 120 times
		enableEndpointDiscovery: false,
	};
	if (connectionInfo.disableSSL) {
		process.env['NODE_TLS_REJECT_UNAUTHORIZED'] = 0;
		// Only the SDK's own Node client can skip the check of the emulator's self-signed certificate
		return new CosmosClient({ endpoint, key, connectionPolicy });
	}
	return new CosmosClient({ endpoint, key, connectionPolicy, httpClient: hckFetchAzureCoreHttpClient() });
}

module.exports = setUpDocumentClient;
