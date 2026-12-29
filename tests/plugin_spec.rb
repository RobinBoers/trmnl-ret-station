# frozen_string_literal: true

require 'json'

RSpec.describe 'RET Station' do
  let(:mocks) do
    { 'http://v0.ovapi.nl/*' => { json: JSON.parse(File.read(File.join(__dir__, 'fixtures/maassluis.json'))) } }
  end

  let(:now) { '2026-06-15T10:00:00Z' }

  %w[list split].each do |view|
    context "as #{view}" do
      let(:custom_fields) { { 'station' => '31008209,31008210', 'view' => view, 'language' => 'nl' } }

      it_behaves_like 'a publishable recipe'
    end
  end
end
