<script>
	import { onMount } from 'svelte';
  
	let getData = {};
 
	// Function to fetch data using GET
	const fetchGetData = async () => {
	  const response = await fetch('/api/v1/ListProject');
	  if (response.ok) {
		getData = await response.json();
	  } else {
		console.error('Failed to fetch GET data');
	  }
	};
  
	onMount(fetchGetData);
  </script>
  
  <h1>Data from GET Request</h1>
  <pre>{JSON.stringify(getData, null, 2)}</pre>
  